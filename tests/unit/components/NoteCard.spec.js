import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import NoteCard from '@/components/NoteCard.vue'

describe('NoteCard', () => {
  const note = {
    id: '1',
    title: '测试笔记',
    image: null,
    likes: [],
    authorId: 'user1'
  }

  const author = { nickname: '测试作者' }

  it('should render title and author', () => {
    setActivePinia(createPinia())
    const wrapper = mount(NoteCard, {
      props: { note, author, liked: false }
    })
    expect(wrapper.text()).toContain('测试笔记')
    expect(wrapper.text()).toContain('测试作者')
  })

  it('should emit open event when clicked', async () => {
    setActivePinia(createPinia())
    const wrapper = mount(NoteCard, {
      props: { note, author, liked: false }
    })
    await wrapper.find('.note-card').trigger('click')
    expect(wrapper.emitted('open')).toBeTruthy()
    expect(wrapper.emitted('open')[0]).toEqual(['1'])
  })

  it('should emit like event when like clicked', async () => {
    setActivePinia(createPinia())
    const wrapper = mount(NoteCard, {
      props: { note, author, liked: false }
    })
    await wrapper.find('.note-likes').trigger('click')
    expect(wrapper.emitted('like')).toBeTruthy()
    expect(wrapper.emitted('like')[0]).toEqual(['1'])
  })
})
