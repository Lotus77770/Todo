import { useState, useEffect, useCallback } from 'react'
import api from '../api'

interface Todo {
  id: number
  title: string
  description: string | null
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  completed: boolean
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

interface Stats {
  total: number
  completed: number
  uncompleted: number
}

interface Props {
  token: string
  onLogout: () => void
}

export default function TodoPage({ token, onLogout }: Props) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, uncompleted: 0 })
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [filterCompleted, setFilterCompleted] = useState<string>('false')
  const [filterPriority, setFilterPriority] = useState<string>('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM')
  const [editDueDate, setEditDueDate] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTodos = useCallback(async () => {
    try {
      const params: any = {}
      if (filterCompleted !== 'all') params.completed = filterCompleted
      if (filterPriority) params.priority = filterPriority
      const res = await api.get('/todos', { params })
      setTodos(res.data)
    } catch (err) {
      console.error('Failed to fetch todos', err)
    }
  }, [filterCompleted, filterPriority])

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/todos/stats')
      setStats(res.data)
    } catch (err) {
      console.error('Failed to fetch stats', err)
    }
  }, [])

  useEffect(() => {
    fetchTodos()
    fetchStats()
  }, [fetchTodos, fetchStats])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await api.post('/todos', { title, description, priority, dueDate: dueDate || undefined })
      setTitle('')
      setDescription('')
      setPriority('MEDIUM')
      setDueDate('')
      fetchTodos()
      fetchStats()
    } catch (err) {
      console.error('Failed to create todo', err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (id: number) => {
    await api.patch(`/todos/${id}/toggle`)
    fetchTodos()
    fetchStats()
  }

  const handleDelete = async (id: number) => {
    await api.delete(`/todos/${id}`)
    fetchTodos()
    fetchStats()
  }

  const handleDeleteCompleted = async () => {
    await api.delete('/todos/completed')
    fetchTodos()
    fetchStats()
  }

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id)
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setEditPriority(todo.priority)
    setEditDueDate(todo.dueDate ? todo.dueDate.slice(0, 10) : '')
  }

  const handleUpdate = async (id: number) => {
    await api.put(`/todos/${id}`, {
      title: editTitle,
      description: editDescription || undefined,
      priority: editPriority,
      dueDate: editDueDate || undefined,
    })
    setEditingId(null)
    fetchTodos()
  }

  const cancelEdit = () => setEditingId(null)

  const priorityBadge = (p: string) => {
    const colors: Record<string, string> = {
      HIGH: 'bg-red-100 text-red-700',
      MEDIUM: 'bg-yellow-100 text-yellow-700',
      LOW: 'bg-green-100 text-green-700',
    }
    const labels: Record<string, string> = {
      HIGH: '高',
      MEDIUM: '中',
      LOW: '低',
    }
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[p] || ''}`}>
        {labels[p] || p}
      </span>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">待办事项</h1>
        <button
          onClick={onLogout}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          退出登录
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-sm text-gray-500">总事项</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-sm text-gray-500">已完成</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-sm text-gray-500">未完成</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.uncompleted}</p>
        </div>
      </div>

      {/* Create Form */}
      <form onSubmit={handleCreate} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="添加新的待办事项..."
              maxLength={50}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              required
            />
          </div>
          <div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述（可选）"
              maxLength={200}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors bg-white"
            >
              <option value="LOW">低优先级</option>
              <option value="MEDIUM">中优先级</option>
              <option value="HIGH">高优先级</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              {loading ? '添加中...' : '添加'}
            </button>
          </div>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-100 shadow-sm px-3 py-1.5">
          <label className="text-sm text-gray-500">状态：</label>
          <select
            value={filterCompleted}
            onChange={(e) => setFilterCompleted(e.target.value)}
            className="text-sm border-none outline-none bg-transparent"
          >
            <option value="false">未完成</option>
            <option value="all">全部</option>
            <option value="true">已完成</option>
          </select>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-100 shadow-sm px-3 py-1.5">
          <label className="text-sm text-gray-500">优先级：</label>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-sm border-none outline-none bg-transparent"
          >
            <option value="">全部</option>
            <option value="HIGH">高</option>
            <option value="MEDIUM">中</option>
            <option value="LOW">低</option>
          </select>
        </div>
        {stats.completed > 0 && (
          <button
            onClick={handleDeleteCompleted}
            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            清除已完成 ({stats.completed})
          </button>
        )}
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {todos.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg">暂无待办事项</p>
            <p className="text-sm mt-1">在上方输入框添加一个吧</p>
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              className={`bg-white rounded-xl border border-gray-100 shadow-sm p-4 transition-all ${
                todo.completed ? 'opacity-60' : ''
              }`}
            >
              {editingId === todo.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={50}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    maxLength={200}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="描述（可选）"
                  />
                  <div className="flex gap-3">
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value as any)}
                      className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="LOW">低</option>
                      <option value="MEDIUM">中</option>
                      <option value="HIGH">高</option>
                    </select>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() => handleUpdate(todo.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      保存
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo.id)}
                    className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3
                        className={`font-medium ${
                          todo.completed ? 'line-through text-gray-400' : 'text-gray-900'
                        }`}
                      >
                        {todo.title}
                      </h3>
                      {priorityBadge(todo.priority)}
                    </div>
                    {todo.description && (
                      <p className="text-sm text-gray-500 mt-1">{todo.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      {todo.dueDate && <span>截止：{new Date(todo.dueDate).toLocaleDateString('zh-CN')}</span>}
                      <span>创建：{new Date(todo.createdAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(todo)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="编辑"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(todo.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="删除"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
