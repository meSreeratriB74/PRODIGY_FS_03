import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function Login(){
  const { login } = useContext(AuthContext);
  const [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const navigate = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/chat');
    } catch (err) { alert(err.response?.data?.msg || err.message); }
  }

  return (
    <>
      <style>
        {`
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(120deg, #a1f6b9ff, #6343e1ff);
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          form {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            display: flex;
            flex-direction: column;
            gap: 15px;
            width: 300px;
          }
          h2 {
            text-align: center;
            margin-bottom: 20px;
            color: #333;
          }
          input {
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 8px;
            font-size: 16px;
          }
          input:focus {
            outline: none;
            border-color: #85fdcdff;
            box-shadow: 0 0 5px #699dfdff;
          }
          button {
            padding: 10px;
            background: #0011ffff;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            transition: 0.3s;
          }
          button:hover {
            background: #a838f8ff;
          }
          p {
            text-align: center;
            margin-top: 10px;
          }
          a {
            color: #5691f0ff;
            text-decoration: none;
            font-weight: bold;
          }
          a:hover {
            text-decoration: underline;
          }
        `}
      </style>
      <form onSubmit={submit}>
        <h2>Login</h2>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Login</button>
        <p>or <Link to="/register">Register</Link></p>
      </form>
    </>
  )
}
