import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const { register } = useContext(AuthContext);
  const [name,setName]=useState(''), [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const navigate = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      await register(name,email,password);
      navigate('/chat');
    } catch (err) { alert(err.response?.data?.msg || err.message); }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'linear-gradient(120deg, #4c72f0ff, #ba66ffff)' }}>
      <form onSubmit={submit} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        padding: '30px',
        borderRadius: '10px',
        background: '#ffffffff',
        boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
        width: '300px',
        textAlign: 'center'
      }}>
        <h2 style={{ marginBottom: '10px', color: '#333' }}>Register</h2>
        <input placeholder="name" value={name} onChange={e=>setName(e.target.value)} style={{
          padding: '10px',
          borderRadius: '5px',
          border: '1px solid #79a7f8ff',
          outline: 'none',
          fontSize: '14px'
        }} />
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} style={{
          padding: '10px',
          borderRadius: '5px',
          border: '1px solid #71a3f4ff',
          outline: 'none',
          fontSize: '14px'
        }} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{
          padding: '10px',
          borderRadius: '5px',
          border: '1px solid #8798f9ff',
          outline: 'none',
          fontSize: '14px'
        }} />
        <button type="submit" style={{
          padding: '10px',
          borderRadius: '5px',
          border: 'none',
          background: '#10a115ff',
          color: '#ffffffff',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'background 0.3s'
        }}
        onMouseOver={e => e.currentTarget.style.background = '#4338ca'}
        onMouseOut={e => e.currentTarget.style.background = '#4f46e5'}
        >
          Register
        </button>
      </form>
    </div>
  )
}
