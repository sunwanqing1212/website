import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TagsBar from '@/components/TagsBar.vue'

describe('TagsBar', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render tags', () => {
    const wrapper = mount(TagsBar, {
      props: { tags: ['全部', '美食', '旅行'], activeTag: '全部' }
    })
    expect(wrapper.text()).toContain('#美食')
    expect(wrapper.text()).toContain('#旅行')
  })

  it('should emit select event when tag clicked', async () => {
    const wrapper = mount(TagsBar, {
      props: { tags: ['全部', '美食'], activeTag: '全部' }
    })
    await wrapper.findAll('.tag')[1].trigger('click')
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('select')[0]).toEqual(['美食'])
  })
})
