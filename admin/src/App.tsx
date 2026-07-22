import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

type Stats = {
  users: number
  proUsers: number
  tasks: number
  activeSessions: number
  aiCallsToday: number
}

type UserRow = {
  id: string
  phone: string
  isPro: boolean
  role: string
  createdAt: string
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('admin_token') || '')
  const [phone, setPhone] = useState('13800000000')
  const [code, setCode] = useState('123456')
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<UserRow[]>([])
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'dash' | 'users' | 'ai'>('dash')
  const [aiUsage, setAiUsage] = useState<{ userId: string; day: string; count: number }[]>([])

  const headers = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token],
  )

  async function login() {
    setError('')
    try {
      await fetch(`${API}/api/v1/auth/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const r = await fetch(`${API}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.message || '登录失败')
      if (data.user?.role !== 'admin') throw new Error('该账号不是管理员')
      localStorage.setItem('admin_token', data.token)
      setToken(data.token)
    } catch (e) {
      setError(e instanceof Error ? e.message : '登录失败')
    }
  }

  function logout() {
    localStorage.removeItem('admin_token')
    setToken('')
    setStats(null)
    setUsers([])
  }

  async function loadAll() {
    if (!token) return
    setError('')
    try {
      const [s, u, a] = await Promise.all([
        fetch(`${API}/api/v1/admin/stats`, { headers }).then((r) => r.json()),
        fetch(`${API}/api/v1/admin/users`, { headers }).then((r) => r.json()),
        fetch(`${API}/api/v1/admin/ai-usage`, { headers }).then((r) => r.json()),
      ])
      if (s.error) throw new Error(s.message || s.error)
      setStats(s)
      setUsers(u.items || [])
      setAiUsage(a.items || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
    }
  }

  useEffect(() => {
    if (token) loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  if (!token) {
    return (
      <div className="login">
        <div className="card">
          <h1>Focusa Admin</h1>
          <p className="muted">管理后台 v0.1 · API {API}</p>
          <label>管理员手机号</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          <label>验证码</label>
          <input value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="button" onClick={login}>
            登录
          </button>
          <p className="hint">种子管理员：13800000000 / 123456（需先启动 server）</p>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">Focusa</div>
        <button type="button" className={tab === 'dash' ? 'active' : ''} onClick={() => setTab('dash')}>
          仪表盘
        </button>
        <button type="button" className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>
          用户
        </button>
        <button type="button" className={tab === 'ai' ? 'active' : ''} onClick={() => setTab('ai')}>
          AI 用量
        </button>
        <div className="spacer" />
        <button type="button" onClick={loadAll}>
          刷新
        </button>
        <button type="button" className="ghost" onClick={logout}>
          退出
        </button>
      </aside>
      <main>
        <header>
          <h2>
            {tab === 'dash' && '仪表盘'}
            {tab === 'users' && '用户列表'}
            {tab === 'ai' && 'AI 用量'}
          </h2>
          <span className="muted">v0.1.0</span>
        </header>
        {error && <p className="error">{error}</p>}
        {tab === 'dash' && stats && (
          <div className="grid">
            <Stat title="用户" value={stats.users} />
            <Stat title="Pro" value={stats.proUsers} />
            <Stat title="任务" value={stats.tasks} />
            <Stat title="会话" value={stats.activeSessions} />
            <Stat title="今日 AI 调用" value={stats.aiCallsToday} />
          </div>
        )}
        {tab === 'users' && (
          <table>
            <thead>
              <tr>
                <th>手机</th>
                <th>角色</th>
                <th>Pro</th>
                <th>注册时间</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.phone}</td>
                  <td>{u.role}</td>
                  <td>{u.isPro ? '是' : '否'}</td>
                  <td>{new Date(u.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'ai' && (
          <table>
            <thead>
              <tr>
                <th>用户 ID</th>
                <th>日期</th>
                <th>次数</th>
              </tr>
            </thead>
            <tbody>
              {aiUsage.map((r, i) => (
                <tr key={`${r.userId}-${r.day}-${i}`}>
                  <td>{r.userId}</td>
                  <td>{r.day}</td>
                  <td>{r.count}</td>
                </tr>
              ))}
              {aiUsage.length === 0 && (
                <tr>
                  <td colSpan={3}>暂无数据</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </main>
    </div>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="stat">
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
    </div>
  )
}
