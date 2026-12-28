import './App.css'
import { useState,useEffect } from 'react';


function App() {
  const [message, setMessage] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");
  const [getUsersMessage, setGetUsersMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [roleChangeMessage, setRoleChangeMessage] = useState("");
  const [updatePasswordMessage, setUpdatePasswordMessage] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPasswordLoading, setIsChangingPasswordLoading] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCurrentPassword, setEditCurrentPassword] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [users, setUsers] = useState(null);
  const [isGettingUsers, setIsGettingUsers] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isChangingRole, setIsChangingRole] = useState(false);
  const [gotUsers, setGotUsers] = useState(false);
  const [userId, setUserId] = useState("");


  useEffect(() => {
    async function handleRefresh() {
      try{
        const response = await fetch("http://localhost:8000/auth/refresh",
          {
            method: "POST",
            credentials: "include"
          }
        );
        if (!response.ok) {
        setAccessToken("");
        setIsLoggedIn(false);
        setUserProfile(null);
        return;
        }
        const result = await response.json();
        setAccessToken(result.ACCESS_TOKEN);

        const profile = await fetch("http://localhost:8000/users/profile",
          {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${result.ACCESS_TOKEN}`
            }
          }
        );
        const profileInfo = await profile.json();
        if (!profile.ok) {
        setLoginMessage(profileInfo.message);
        setAccessToken("");
        setIsLoggedIn(false);
        setUserProfile(null);
        return;
        }
        setUserProfile(profileInfo);
        setIsLoggedIn(true);
      } catch(error) {
        setAccessToken("");
        setIsLoggedIn(false);
        setUserProfile(null);
      } finally {
        setIsAuthLoading(false);
      }
    } 
    handleRefresh();
    
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("http://localhost:8000/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message);
        return;
      }
      setMessage("Registration successful!");
      event.target.reset();
      console.log(result);
    } catch (error) {
      setMessage("Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  }  

  async function handleLogin(event){
    event.preventDefault();
    setLoginLoading(true);
    setLoginMessage("");
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
          },
        body: JSON.stringify(data),
        credentials:"include"
      });
      const result = await response.json();
      if (!response.ok) {
        setLoginMessage(result.message);
        return;
      }

      const profile = await fetch("http://localhost:8000/users/profile",
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${result.accessToken}`
          }
        }
      );
      const profileInfo = await profile.json();
      if (!profile.ok) {
        setLoginMessage(profileInfo.message);
        setAccessToken("");
        setIsLoggedIn(false);
        setUserProfile(null);

        return;
      }
      setUserProfile(profileInfo);
    
      setAccessToken(result.accessToken);
      setIsLoggedIn(true);
      setLoginMessage(result.message);
      event.target.reset();
    } catch (error) {
      setLoginMessage("Unable to connect to the server");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("http://localhost:8000/auth/logout",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        },
        credentials: "include"
      }
      );
      if (!response.ok) {
        const result = await response.json();
        setLogoutMessage(result.message);
        return;
      }
      setAccessToken("");
      setIsLoggedIn(false);
      setUserProfile(null);
      setLogoutMessage("");
      setLoginMessage("");

    } catch (error) {
      setLogoutMessage("Unable to connect to the server");
    }
    
  }

  function handleEdit() {
    if (isEditing) {
      setIsEditing(false);
      setEditName(userProfile.name);
      setEditAge(userProfile.age);
      setEditEmail(userProfile.email);
    }
    else {
      setEditName(userProfile.name);
      setEditAge(userProfile.age);
      setEditEmail(userProfile.email);
      setIsEditing(true);
      setIsChangingPassword(false);
    }
  }

  function otherEdit(user) {
    if (isEditing) {
      setIsEditing(false);
      setEditName(user.name);
      setEditAge(user.age);
      setEditEmail(user.email);
      setUserId("");
    }
    else {
      setEditName(user.name);
      setEditAge(user.age);
      setEditEmail(user.email);
      setUserId(user._id);
      setIsEditing(true);
      setIsChangingPassword(false);
    }
  }
  function cancelOtherEdit() {
    setIsEditing(false);
    setUserId("");
    setUpdateMessage("");
  }
  async function handleSave(event) {
    event.preventDefault();
    setIsSavingProfile(true);
    const data = {
      name: editName,
      age: Number(editAge),
      email: editEmail
    }
    try {
      const response = await fetch(`http://localhost:8000/users/${userProfile._id}`, {
        method: "PUT",
        headers: {
          "Content-Type":"application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(data)
      }
      );
      const result = await response.json();
      if (!response.ok) {
        setUpdateMessage(result.message);
        return;
      }
      setUpdateMessage(result.message);
      setUserProfile(prev => ({
        ...prev,
        ...result.user
      }));
      setIsEditing(false);
    } catch (error) {
      setUpdateMessage("Unable to connect to the server");
    } finally {
      setIsSavingProfile(false);
    }
  }
  async function handleOtherSave(event){
    event.preventDefault();
    setIsSavingProfile(true);
    const data = {
      name: editName,
      age: Number(editAge),
      email: editEmail
    }
    try {
      const response = await fetch(`http://localhost:8000/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type":"application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(data)
      }
      );
      const result = await response.json();
      if (!response.ok) {
        setUpdateMessage(result.message);
        return;
      }
      setUpdateMessage(result.message);
      setUsers(prev =>
        prev.map(user =>
          user._id === userId
            ? { ...user, ...result.user }
            : user
        )
      );
      setIsEditing(false);
      setUserId("");
    } catch (error) {
      setUpdateMessage("Unable to connect to the server");
    } finally {
      setIsSavingProfile(false);
    }
  }
  async function handlePasswordChange(event) {
    event.preventDefault();
    if (editNewPassword !== confirmNewPassword) {
      setUpdatePasswordMessage("Both password dosent match");
      return;
    }
    setIsChangingPasswordLoading(true);
    const data = {
      currentPassword: editCurrentPassword,
      newPassword:editNewPassword
    }
    try {
      const response = await fetch("http://localhost:8000/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type":"application/json"
          },
          body: JSON.stringify(data),
          credentials: "include"
        }
      ); 
      const result = await response.json();
      if (!response.ok) {
        setUpdatePasswordMessage(result.message);
        return;
      }
      setIsChangingPassword(false);
      setEditCurrentPassword("");
      setEditNewPassword("");
      setConfirmNewPassword("");
      setAccessToken("");
      setIsLoggedIn(false);
      setUserProfile(null);
      setUpdatePasswordMessage(result.message);
      
    } catch (error) {
      setUpdatePasswordMessage("Unable to connect to the server");
    }finally{
      setIsChangingPasswordLoading(false);
    }
  }

  function handleChangePassword() {
    if (isChangingPassword) {
      setIsChangingPassword(false);
      setUpdatePasswordMessage("");
    }
    else {
      setIsChangingPassword(true);
      setIsEditing(false);
      setUpdatePasswordMessage("");
    }
    setEditCurrentPassword("");
    setEditNewPassword("");
    setConfirmNewPassword("");
  }

  async function handleUsers() {
  setIsGettingUsers(true);
  setGetUsersMessage("");

  try {
    const response = await fetch("http://localhost:8000/users", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      setGetUsersMessage(result.message);
      return;
    }

    setUsers(result);
    setGotUsers(true);

  } catch (error) {
    setGetUsersMessage("Unable to connect to the server");
  } finally {
    setIsGettingUsers(false);
  }
  }
  
  async function handleDeleteUser(userId) {
    setDeleteMessage("");
    setIsDeleting(true);
    try {
      const response = await fetch(`http://localhost:8000/users/${userId}`, {
      method: "DELETE",
      headers: {
        "Authorization" : `Bearer ${accessToken}`
      }
      });
      const result = await response.json();
      if (!response.ok) {
        setDeleteMessage(result.message);
        return;
      }
      setUsers(prev => prev.filter(user => user._id !== userId));
      setDeleteMessage(result.message);
      setUserId("");
    } catch (error) {
      setDeleteMessage("Unable to connect to the server");
    } finally {
      setIsDeleting(false);
    }
  }
  async function handleRoleChange(user, promote) {
    let newRole = user.role;
    if (user.role == "user" && promote) {
      newRole = "editor";
    } else if (user.role == "editor" && promote) {
      newRole = "admin";
    } else if (user.role == "editor" && !promote) {
      newRole = "user";
    } else if (user.role == "admin" && !promote) {
      newRole = "editor";
    }
    setIsChangingRole(true);
    setRoleChangeMessage("");
    setUserId(user._id);
    try {
      const response = await fetch(`http://localhost:8000/users/${user._id}/role`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body :JSON.stringify({role:newRole})
      });
      const result = await response.json();
      if (!response.ok) {
        setRoleChangeMessage(result.message);
        return;
      }
      setRoleChangeMessage(result.message);
      setUsers(prev =>
        prev.map(u =>
          u._id === user._id
            ? { ...u, role: newRole }
            : u
        )
      );

      setUserId("");
    } catch (error) {
      setRoleChangeMessage("Unable to connect to the server")
    } finally {
      setIsChangingRole(false);
    }
  }

  return(
    <div className="container">
      {isAuthLoading ? (
        <p>Checking session...</p>
      ) : isLoggedIn ? (
        <div>
          <h1>Welcome!</h1>
            {userProfile?.role === "admin" && (
            <>
                {!gotUsers ? (
                  isChangingPassword ? <>
                    <form onSubmit={handlePasswordChange}>
                      <label htmlFor="password">Current Password</label>
                      <input type="password" value={editCurrentPassword} onChange={((e) => setEditCurrentPassword(e.target.value))} />
                      
                      <label htmlFor="password">New Password</label>
                      <input type="password" value={editNewPassword} onChange={((e) => setEditNewPassword(e.target.value))} />
                      
                      <label htmlFor="password">Confirm New Password</label>
                      <input type="password" value={confirmNewPassword} onChange={((e)=>setConfirmNewPassword(e.target.value))}/>

                      <button type="submit" disabled={isChangingPasswordLoading}>{isChangingPasswordLoading?"Changing Password":"Change Password"}</button>

                      <button type="button" onClick={handleChangePassword}>
                        Cancel
                      </button>
                    </form>
                    <p className='message'>{updatePasswordMessage}</p>
                    </>
                    :
                <>
                  <h2>Admin Dashboard</h2>

                  <p className="name">Name: {userProfile?.name}</p>
                  <p className="age">Age: {userProfile?.age}</p>
                  <p className="email">Email: {userProfile?.email}</p>

                  <button
                    type="button"
                    onClick={handleUsers}
                    disabled={isGettingUsers}
                  >
                    {isGettingUsers ? "Getting Users..." : "Users"}
                  </button>

                  <button type="button" onClick={handleLogout}>
                    Logout
                  </button>

                  <button type="button" onClick={handleChangePassword}>Change Password</button> 
                  {logoutMessage && <p>{logoutMessage}</p>}
                  {getUsersMessage && <p>{getUsersMessage}</p>}
                </>
              ) : (
                    <>
                  {users?.length > 0 ? 
                    isEditing?
                      <>
                      <form onSubmit={handleOtherSave}>
                      <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}/>

                      <input type="number" value={editAge} onChange={(e) => setEditAge(Number(e.target.value))}/>

                      <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />

                      <button type="button" onClick={cancelOtherEdit}>
                        Cancel
                      </button>

                      <button type="submit" disabled={isSavingProfile}>{isSavingProfile? "Saving...":
                      "Save"}
                      </button>
                    </form>  
                    <p className="message">{updateMessage}</p>    
                      </>:
                      <>
                        <h2>Users</h2>
                        
                        {users?.map((user) => (
                        <div key={user._id} className='users'>
                        <p>Name: {user.name}</p>
                        <p>Age: {user.age}</p>
                        <p>Email: {user.email}</p>
                        <p>Role: {user.role}</p>
                        <button type='button' onClick={() => otherEdit(user)} disabled={isEditing}>Edit</button>
                        {(user.role !== "admin") && <>
                        <button type="button" onClick={() =>{ 
                        if (window.confirm("Are you sure you want to delete this user?"))
                        handleDeleteUser(user._id)}} disabled={isDeleting}>Delete</button> 
                        <button type='button' disabled={isChangingRole} onClick={()=>handleRoleChange(user,true)}>Promote</button>
                        <button type='button' disabled={isChangingRole} onClick={()=>handleRoleChange(user,false)}>Demote</button>
                            </>}
                        
                        <br />
                        </div>
                        ))} 
                        {deleteMessage && <p>{deleteMessage}</p>}
                        {roleChangeMessage && <p>{roleChangeMessage}</p>}
                        <button
                        type="button"
                        onClick={() => {
                          setGotUsers(false);
                          setUsers(null);
                          setGetUsersMessage("");
                        }}
                      >
                        Back
                      </button>    
                      </>
                          
                        : <>"No users found"
                        <button
                        type="button"
                        onClick={() => {
                          setGotUsers(false);
                          setUsers(null);
                          setGetUsersMessage("");
                        }}
                      >
                        Back
                      </button>
                        </>}
                </>
              )}
            </>
          )}
          {userProfile.role === "editor" && (
            <>
                {!gotUsers ? (
                  isChangingPassword ? <>
                    <form onSubmit={handlePasswordChange}>
                      <label htmlFor="password">Current Password</label>
                      <input type="password" value={editCurrentPassword} onChange={((e) => setEditCurrentPassword(e.target.value))} />
                      
                      <label htmlFor="password">New Password</label>
                      <input type="password" value={editNewPassword} onChange={((e) => setEditNewPassword(e.target.value))} />
                      
                      <label htmlFor="password">Confirm New Password</label>
                      <input type="password" value={confirmNewPassword} onChange={((e)=>setConfirmNewPassword(e.target.value))}/>

                      <button type="submit" disabled={isChangingPasswordLoading}>{isChangingPasswordLoading?"Changing Password":"Change Password"}</button>

                      <button type="button" onClick={handleChangePassword}>
                        Cancel
                      </button>
                    </form>
                    <p className='message'>{updatePasswordMessage}</p>
                    </>
                    :
                <>
                  <h2>Editor Dashboard</h2>

                  <p className="name">Name: {userProfile?.name}</p>
                  <p className="age">Age: {userProfile?.age}</p>
                  <p className="email">Email: {userProfile?.email}</p>

                  <button
                    type="button"
                    onClick={handleUsers}
                    disabled={isGettingUsers}
                  >
                    {isGettingUsers ? "Getting Users..." : "Users"}
                  </button>

                  <button type="button" onClick={handleLogout}>
                    Logout
                  </button>
                  <button type="button" onClick={handleChangePassword}>Change Password</button>

                  {logoutMessage && <p>{logoutMessage}</p>}
                  {getUsersMessage && <p>{getUsersMessage}</p>}
                </>
              ) : (
                    <>
                  {users?.length > 0 ? 
                    isEditing?
                      <>
                      <form onSubmit={handleOtherSave}>
                      <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}/>

                      <input type="number" value={editAge} onChange={(e) => setEditAge(Number(e.target.value))}/>

                      <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />

                      <button type="button" onClick={cancelOtherEdit}>
                        Cancel
                      </button>

                      <button type="submit" disabled={isSavingProfile}>{isSavingProfile? "Saving...":
                      "Save"}
                      </button>
                    </form>  
                    <p className="message">{updateMessage}</p>    
                      </>:
                      <>
                        <h2>Users</h2>

                        {users?.map((user) => (
                        <div key={user._id} className='users'>
                        <p>Name: {user.name}</p>
                        <p>Age: {user.age}</p>
                        <p>Email: {user.email}</p>
                        <p>Role: {user.role}</p>
                        <button type='button' onClick={() => otherEdit(user)} disabled={isEditing}>Edit</button>
                        <br />
                        </div>
                        ))} 
                        <button
                        type="button"
                        onClick={() => {
                          setGotUsers(false);
                          setUsers(null);
                          setGetUsersMessage("");
                        }}
                      >
                        Back
                      </button>    
                      </>
                          
                        : <>"No users found"
                        <button
                        type="button"
                        onClick={() => {
                          setGotUsers(false);
                          setUsers(null);
                          setGetUsersMessage("");
                        }}
                      >
                        Back
                      </button>
                        </>}
                </>
              )}
            </>
          )}
          {userProfile.role === "user" && (
              <>
                {isEditing ?
                  <>
                    <form onSubmit={handleSave}>
                      <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)}/>

                      <input type="number" value={editAge} onChange={(e) => setEditAge(Number(e.target.value))}/>

                      <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />

                      <button type="button" onClick={handleEdit}>
                        Cancel
                      </button>

                      <button type="submit" disabled={isSavingProfile || (editName===userProfile.name && Number(editAge)===Number(userProfile.age) && editEmail===userProfile.email)}>{isSavingProfile? "Saving...":
                      "Save"}
                      </button>
                    </form>  
                    <p className="message">{updateMessage}</p>
                  </> : isChangingPassword ? <>
                    <form onSubmit={handlePasswordChange}>
                      <label htmlFor="password">Current Password</label>
                      <input type="password" value={editCurrentPassword} onChange={((e) => setEditCurrentPassword(e.target.value))} />
                      
                      <label htmlFor="password">New Password</label>
                      <input type="password" value={editNewPassword} onChange={((e) => setEditNewPassword(e.target.value))} />
                      
                      <label htmlFor="password">Confirm New Password</label>
                      <input type="password" value={confirmNewPassword} onChange={((e)=>setConfirmNewPassword(e.target.value))}/>

                      <button type="submit" disabled={isChangingPasswordLoading}>{isChangingPasswordLoading?"Changing Password":"Change Password"}</button>

                      <button type="button" onClick={handleChangePassword}>
                        Cancel
                      </button>
                    </form>
                    <p className='message'>{updatePasswordMessage}</p>
                    </>
                    :
                  <>
                    <p>User Dashboard</p>
                    <p className="name">Name: {userProfile?.name}</p>
                    <p className="age">Age: {userProfile?.age}</p>
                    <p className="email">Email: {userProfile?.email}</p>
                    <button type="button" onClick={handleLogout}>Logout</button>
                    <button type="button" onClick={handleEdit}>Edit</button>
                    <button type="button" onClick={handleChangePassword}>Change Password</button>
                    {logoutMessage && <p className="message">{logoutMessage}</p>}
                  </>  
                }
            </>
          )}
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Name:</label>
            <input type="text" id="name" name="name" placeholder="Enter your name" required />

            <label htmlFor="age">Age:</label>
            <input type="number" id="age" name="age" placeholder="Enter your age" required />

            <label htmlFor="email">Email:</label>
            <input type="email" id="email" name="email" placeholder="Enter your email" required />

            <label htmlFor="password">Password:</label>
            <input type="password" id="password" name="password" placeholder="Enter your password" required />

            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email:</label>
            <input type="email" id="login-email" name="email" placeholder="Enter your email" required />

            <label htmlFor="login-password">Password:</label>
            <input type="password" id="login-password" name="password" placeholder="Enter your password" required />

            <button type="submit" disabled={loginLoading}>
              {loginLoading ? "Logging in..." : "Login"}
            </button>

            {loginMessage && <p className="message">{loginMessage}</p>}
          </form>
        </>
      )}
    </div>
      );
}

export default App
