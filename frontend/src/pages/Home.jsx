import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useNavigate, Link } from 'react-router-dom';

const Home = () => {
    const [user, setUser] = useState(null);
    const [code, setCode] = useState('');
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const u = localStorage.getItem('user');
        if (u) {
            setUser(JSON.parse(u));
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleRedeem = async (e) => {
        e.preventDefault();
        setMsg('');
        setError('');
        try {
            await api.post('/auth/redeem', { code, user_id: user.id });
            setMsg('兑换成功！您的授权已激活。');
        } catch (err) {
            setError(err.response?.data?.message || '兑换失败，请检查兑换码');
        }
    };

    const logout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50">
             <nav className="bg-white shadow">
                <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-800">授权管理系统</h1>
                        </div>
                        <div className="flex items-center space-x-6">
                            <span className="text-gray-700 font-medium">欢迎, {user.username}</span>
                            {user.is_admin && <Link to="/admin" className="text-blue-600 hover:text-blue-800 transition-colors">管理后台</Link>}
                            <button onClick={logout} className="text-red-600 hover:text-red-800 transition-colors cursor-pointer">退出登录</button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="py-10 mx-auto max-w-3xl sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-md sm:rounded-xl">
                    <div className="px-4 py-5 sm:p-8">
                        <h3 className="text-2xl font-bold leading-6 text-gray-900 border-b pb-4 mb-6">激活授权</h3>
                        
                        {msg && (
                            <div className="p-4 mb-4 text-green-700 bg-green-100 rounded-lg flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                {msg}
                            </div>
                        )}
                        {error && (
                            <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-lg flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                                {error}
                            </div>
                        )}

                        <div className="mt-2 text-sm text-gray-500">
                            <p>请输入您的产品兑换码以激活服务授权。激活后即可使用相关功能。</p>
                        </div>
                        
                        <form className="mt-8 sm:flex sm:items-start" onSubmit={handleRedeem}>
                            <div className="w-full sm:max-w-md">
                                <label htmlFor="code" className="sr-only">兑换码</label>
                                <input
                                    type="text"
                                    name="code"
                                    id="code"
                                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-base"
                                    placeholder="请输入兑换码"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                />
                            </div>
                            <button
                                type="submit"
                                className="mt-3 w-full inline-flex items-center justify-center px-6 py-3 border border-transparent shadow-md font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-4 sm:w-auto sm:text-base transition-all transform hover:scale-105"
                            >
                                立即激活
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
