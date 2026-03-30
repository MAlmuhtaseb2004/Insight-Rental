import React from 'react'
import axios from 'axios'
import {useAuth} from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/user";



const Login = ({setShowLogin}) => {


  const { login } = useAuth();
  const [state, setState] = React.useState("login");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  

   const onSubmitHandler = async (event) => {
    event.preventDefault() ;

    try {
        let response ;

        if (state === "register") {
          response = await axios.post(`${API_URL}/register` ,{name , email , password}) ;
          // Register now returns both token and user data
          if (response.data.success) {
            login(response.data.token, response.data.user);
            setShowLogin(false);
            alert("Account created successfully!");
          }
        }
        else {
          response = await axios.post(`${API_URL}/login` ,{email , password});
          // Login returns both token and user data
          if (response.data.success) {
            login(response.data.token, response.data.user);
            setShowLogin(false);
            alert("Login successful!");
          }
        }
    }catch(error){
      console.log(error) ; 
      alert(error.response?.data?.message || "Something went wrong") ; 
    }

   }     

  return (
    <div  onClick={() => setShowLogin(false)} className='fixed top-0 bottom-0 left-0 right-0 z-100 flex items-center 
    text-sm text-gray-600 bg-black/50'>
        <form onSubmit={onSubmitHandler} onClick={(e) => e.stopPropagation()} className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-gray-500 rounded-lg shadow-xl border border-gray-200 bg-white">
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span> {state === "login" ? "Login" : "Sign Up"}
        </p>
        {state === "register" && (
          <div className="w-full">
            <p>Name</p>
            <input onChange={(e) => setName(e.target.value)} value={name} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" type="text" required />
          </div>
        )}
        <div className="w-full ">
          <p>Email</p>
          <input onChange={(e) => setEmail(e.target.value)} value={email} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" type="email" required />
        </div>
        <div className="w-full ">
          <p>Password</p>
          <input onChange={(e) => setPassword(e.target.value)} value={password} placeholder="type here" className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" type="password" required />
        </div>
        {state === "register" ? (
          <p>
            Already have account? <span onClick={() => setState("login")} className="text-primary cursor-pointer">click here</span>
          </p>
        ) : (
          <p>
            Create an account? <span onClick={() => setState("register")} className="text-primary cursor-pointer">click here</span>
          </p>
        )}
        <button className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2 rounded-md cursor-pointer">
          {state === "register" ? "Create Account" : "Login"}
        </button>
      </form>
    </div>
  )
}

export default Login