import type { Component } from 'vue'

export type ToolCategory = 'developer' | 'text' | 'media'

export interface ToolMeta {
  id: string
  name: string
  slug: string
  description: string
  keywords: string[]
  category: ToolCategory
  icon: string
  component: () => Promise<Component>
}

export interface ToolCategoryInfo {
  id: ToolCategory
  label: string
  description: string
}
