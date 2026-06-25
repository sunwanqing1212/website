import { getUsers, getNotes } from './index.js'

const DEMO_USER = {
  id: 'demo_user',
  username: 'demo',
  password: '123456',
  nickname: '生活分享家',
  createdAt: new Date().toISOString()
}

const DEMO_NOTES = [
  {
    id: 'demo_note_1',
    authorId: 'demo_user',
    title: '周末在家做的猫饭，主子吃得超香！',
    desc: '用了鸡胸肉、南瓜和一点点胡萝卜，蒸15分钟就好了。营养又健康，关键是主子很给面子~ #猫饭 #宠物 #周末',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    tags: ['猫饭', '宠物', '周末'],
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    reposts: []
  },
  {
    id: 'demo_note_2',
    authorId: 'demo_user',
    title: '这本书真的太治愈了，推荐给大家',
    desc: '最近睡前都会读几页，心情都变好了。你们最近在看什么书？ #读书 #治愈',
    image: null,
    tags: ['读书', '治愈'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    reposts: []
  },
  {
    id: 'demo_note_3',
    authorId: 'demo_user',
    title: '今日份早餐打卡',
    desc: '牛油果滑蛋三明治 + 拿铁，简单又满足 #早餐 #美食',
    image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    tags: ['早餐', '美食'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    likes: [],
    favorites: [],
    comments: [],
    reposts: []
  }
]

export function seedDemoData() {
  const usersMap = getUsers()
  if (usersMap.has('demo_user')) return

  usersMap.set(DEMO_USER.id, { ...DEMO_USER })

  const notesMap = getNotes()
  for (const note of DEMO_NOTES) {
    notesMap.set(note.id, { ...note })
  }
}
