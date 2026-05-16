import React, { useState, useEffect } from 'react';
import { api } from '../api';

const AdminDashboard = () => {
    const [codes, setCodes] = useState([]);
    const [settings, setSettings] = useState({});
    const [amount, setAmount] = useState(1);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const sReq = await api.post('/admin/get_settings');
            setSettings(sReq.data);
            const cReq = await api.post('/admin/get_codes');
            setCodes(cReq.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleGenerate = async () => {
        try {
            await api.post('/admin/generate_codes', { amount });
            setMsg(`成功生成 ${amount} 个兑换码`);
            fetchData();
            setTimeout(() => setMsg(''), 3000);
        } catch (err) {
            setMsg('生成失败');
        }
    };

    const toggleRegistration = async () => {
        const newVal = settings.registration_enabled === '1' ? false : true;
        try {
            await api.post('/admin/toggle_registration', { enabled: newVal });
            setSettings({ ...settings, registration_enabled: newVal ? '1' : '0' });
            setMsg(`用户注册功能已 ${newVal ? '开启' : '关闭'}`);
            setTimeout(() => setMsg(''), 3000);
        } catch (err) {
            setMsg('设置更新失败');
        }
    };

    return (
        <div className="min-h-screen p-8 bg-gray-100">
            <div className="max-w-6xl mx-auto space-y-8">
                <header className="flex items-center justify-between pb-6 border-b border-gray-300">
                    <h1 className="text-3xl font-bold text-gray-800">管理后台</h1>
                    <a href="/" className="px-4 py-2 text-white bg-gray-600 rounded hover:bg-gray-700 transition-colors">返回首页</a>
                </header>

                {msg && <div className="p-4 mb-4 text-blue-700 bg-blue-100 rounded-lg shadow-sm">{msg}</div>}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Settings Panel */}
                    <div className="p-6 bg-white rounded-lg shadow-md transition-shadow hover:shadow-lg">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">系统设置</h2>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <span className="text-gray-700 font-medium">用户注册功能</span>
                            <button
                                onClick={toggleRegistration}
                                className={`px-6 py-2 font-bold text-white rounded-full transition-all transform hover:scale-105 ${
                                    settings.registration_enabled === '1' 
                                    ? 'bg-green-500 hover:bg-green-600 shadow-green-500/50' 
                                    : 'bg-red-500 hover:bg-red-600 shadow-red-500/50'
                                } shadow-lg`}
                            >
                                {settings.registration_enabled === '1' ? '已开启' : '已关闭'}
                            </button>
                        </div>
                    </div>

                    {/* Code Generation Panel */}
                    <div className="p-6 bg-white rounded-lg shadow-md transition-shadow hover:shadow-lg">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">生成兑换码</h2>
                        <div className="flex gap-4">
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="数量"
                            />
                            <button
                                onClick={handleGenerate}
                                className="px-6 py-2 text-white bg-blue-600 w-[120px] rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all transform hover:scale-105"
                            >
                                生成
                            </button>
                        </div>
                    </div>
                </div>

                {/* Codes List */}
                <div className="p-6 bg-white rounded-lg shadow-md">
                    <h2 className="mb-4 text-xl font-semibold text-gray-800">最新兑换码 (Top 50)</h2>
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full text-left table-auto">
                            <thead className="bg-gray-50 text-gray-700 font-medium">
                                <tr>
                                    <th className="px-6 py-3 border-b">ID</th>
                                    <th className="px-6 py-3 border-b">兑换码</th>
                                    <th className="px-6 py-3 border-b">状态</th>
                                    <th className="px-6 py-3 border-b">创建时间</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {codes.map((code) => (
                                    <tr key={code.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3">{code.id}</td>
                                        <td className="px-6 py-3 font-mono text-blue-600 font-medium">{code.code}</td>
                                        <td className="px-6 py-3">
                                            {code.is_used === 1 || code.is_used === true ? 
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                    已使用
                                                </span> : 
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    未使用
                                                </span>
                                            }
                                        </td>
                                        <td className="px-6 py-3 text-gray-500 text-sm">{code.created_at}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
