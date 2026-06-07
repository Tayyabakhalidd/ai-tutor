'use client';
import { useState } from 'react';
import { auth } from '../../lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile
} from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function Login() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        if (!result.user.emailVerified) {
          setError('Please verify your email first. Check your inbox!');
          setLoading(false);
          return;
        }
        router.push('/');
      } else {
        if (!name.trim()) {
          setError('Please enter your name.');
          setLoading(false);
          return;
        }
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: name });
        await sendEmailVerification(result.user);
        setSuccess('✅ Account created! Please check your email and verify your account before logging in.');
        setIsLogin(true);
      }
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') setError('This email is already registered. Please login.');
      else if (err.code === 'auth/wrong-password') setError('Wrong password. Please try again.');
      else if (err.code === 'auth/user-not-found') setError('No account found with this email.');
      else if (err.code === 'auth/weak-password') setError('Password must be at least 6 characters.');
      else if (err.code === 'auth/invalid-email') setError('Please enter a valid email address.');
      else setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f0faf4, #e8f8f0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ background: 'white', borderRadius: 28, padding: '48px 44px', boxShadow: '0 20px 60px rgba(0,0,0,0.1)', width: 420 }}>
        
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 68, height: 68, background: 'linear-gradient(135deg, #2ecc71, #27ae60)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, margin: '0 auto 16px' }}>🤖</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a1a', marginBottom: 6 }}>AI Tutor</h1>
          <p style={{ fontSize: 14, color: '#888', fontWeight: 500 }}>Internee.pk Personalized Learning</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: '#f5f5f5', borderRadius: 14, padding: 4, marginBottom: 28 }}>
          <button onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
            style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: isLogin ? 'white' : 'transparent', color: isLogin ? '#2ecc71' : '#888', boxShadow: isLogin ? '0 2px 8px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.2s' }}>
            Login
          </button>
          <button onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
            style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', background: !isLogin ? 'white' : 'transparent', color: !isLogin ? '#2ecc71' : '#888', boxShadow: !isLogin ? '0 2px 8px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.2s' }}>
            Register
          </button>
        </div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!isLogin && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 6, display: 'block' }}>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '13px 18px', border: '1.5px solid #e8e8e8', borderRadius: 14, fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#333', boxSizing: 'border-box' }}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 6, display: 'block' }}>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '13px 18px', border: '1.5px solid #e8e8e8', borderRadius: 14, fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#333', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 6, display: 'block' }}>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
              style={{ width: '100%', padding: '13px 18px', border: '1.5px solid #e8e8e8', borderRadius: 14, fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#333', boxSizing: 'border-box' }}
            />
          </div>

          {error && (
            <div style={{ background: '#fff5f5', border: '1.5px solid #ffcccc', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#e53e3e', fontWeight: 500 }}>
              ❌ {error}
            </div>
          )}

          {success && (
            <div style={{ background: '#f0faf4', border: '1.5px solid #b2f5c8', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#27ae60', fontWeight: 500 }}>
              {success}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading}
            style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #2ecc71, #27ae60)', color: 'white', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(46,204,113,0.4)', opacity: loading ? 0.7 : 1, fontFamily: 'inherit', marginTop: 4 }}>
            {loading ? 'Please wait...' : isLogin ? '🔐 Login' : '🚀 Create Account'}
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#aaa', marginTop: 24 }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
            style={{ color: '#2ecc71', fontWeight: 700, cursor: 'pointer' }}>
            {isLogin ? 'Register here' : 'Login here'}
          </span>
        </p>
      </div>
    </div>
  );
}