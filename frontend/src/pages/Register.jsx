import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { RegisterPage } from "../components/register/register-page";

export default function Register(){
    const[form,setForm]=useState({name: '', email: '', password: '', role: 'Student'});
    const [heroRole, setHeroRole] = useState('student');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const{register}=useAuth();
    const navigate=useNavigate();
    const handleSubmit=async(e)=>{
        e.preventDefault();
    setError('');
    setLoading(true);
    try{
        const user = await register(form);
      if (user.role === 'Student') navigate('/student/dashboard');
      else if (user.role === 'Recruiter') navigate('/recruiter/dashboard');
      else navigate('/admin/dashboard');
    }
    catch(err){
        setError(err.response?.data?.message || 'Registration failed');
    } finally {
        setLoading(false);
    }
    };
    return (
      <RegisterPage
        role={heroRole}
        setRole={setHeroRole}
        form={form}
        setForm={setForm}
        error={error}
        loading={loading}
        handleSubmit={handleSubmit}
      />
    );
}