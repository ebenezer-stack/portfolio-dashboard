<template>
  <div class="rich-editor-wrap">
    <div ref="editorContainer" class="rich-editor-quill" :style="{ minHeight: minHeight }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import 'quill/dist/quill.snow.css'

const props = withDefaults(defineProps<{
  modelValue: string
  placeholder?: string
  minHeight?: string
}>(), {
  placeholder: 'Rédigez votre contenu...',
  minHeight: '180px'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editorContainer = ref<HTMLElement | null>(null)
let quillInstance: any = null
let isInternalChange = false
let cleanupTablePicker: (() => void) | null = null
let cleanupImageOverlay: (() => void) | null = null

const emitCurrentHtml = () => {
  if (!quillInstance) return
  isInternalChange = true
  const html = quillInstance.root.innerHTML
  const hasContent = quillInstance.getText().trim().length > 0 || /<(img|iframe|video|table)/i.test(html)
  emit('update:modelValue', hasContent ? html : '')
  setTimeout(() => {
    isInternalChange = false
  }, 0)
}

const setupImageResize = (quill: any) => {
  const container = quill.root.parentElement as HTMLElement | null
  if (!container) return
  container.style.position = 'relative'

  let imgOverlay: HTMLElement | null = null

  const removeOverlay = () => {
    imgOverlay?.remove()
    imgOverlay = null
  }

  cleanupImageOverlay = removeOverlay

  const showOverlay = (img: HTMLImageElement) => {
    removeOverlay()

    imgOverlay = document.createElement('div')
    Object.assign(imgOverlay.style, {
      position: 'absolute',
      border: '2px solid #15493a',
      pointerEvents: 'none',
      boxSizing: 'border-box',
      zIndex: '100'
    })

    const reposition = () => {
      if (!imgOverlay) return
      const ir = img.getBoundingClientRect()
      const cr = container.getBoundingClientRect()
      imgOverlay.style.left = `${ir.left - cr.left + container.scrollLeft}px`
      imgOverlay.style.top = `${ir.top - cr.top + container.scrollTop}px`
      imgOverlay.style.width = `${ir.width}px`
      imgOverlay.style.height = `${ir.height}px`
    }

    reposition()
    container.appendChild(imgOverlay)

    const HANDLES: [string, string, string, string, string, number, number][] = [
      ['-6px', 'auto', 'auto', '-6px', 'nw-resize', -1, -1],
      ['-6px', 'auto', 'auto', 'calc(50% - 6px)', 'n-resize', 0, -1],
      ['-6px', '-6px', 'auto', 'auto', 'ne-resize', 1, -1],
      ['calc(50% - 6px)', '-6px', 'auto', 'auto', 'e-resize', 1, 0],
      ['auto', '-6px', '-6px', 'auto', 'se-resize', 1, 1],
      ['auto', 'auto', '-6px', 'calc(50% - 6px)', 's-resize', 0, 1],
      ['auto', 'auto', '-6px', '-6px', 'sw-resize', -1, 1],
      ['calc(50% - 6px)', 'auto', 'auto', '-6px', 'w-resize', -1, 0]
    ]

    HANDLES.forEach(([top, right, bottom, left, cursor, xSign, ySign]) => {
      const handle = document.createElement('div')
      Object.assign(handle.style, {
        position: 'absolute',
        width: '12px',
        height: '12px',
        background: '#15493a',
        border: '2px solid #ffffff',
        borderRadius: '3px',
        cursor,
        pointerEvents: 'all',
        zIndex: '101',
        boxSizing: 'border-box',
        top,
        right,
        bottom,
        left
      })
      imgOverlay!.appendChild(handle)

      handle.addEventListener('mousedown', (e: MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        const startX = e.clientX
        const startY = e.clientY
        const startW = img.offsetWidth || img.naturalWidth || 300
        const startH = img.offsetHeight || img.naturalHeight || 200
        img.style.width = `${startW}px`
        img.style.height = `${startH}px`

        const onMove = (ev: MouseEvent) => {
          if (xSign !== 0) {
            const newW = Math.max(40, startW + (ev.clientX - startX) * xSign)
            img.style.width = `${newW}px`
            img.setAttribute('width', String(Math.round(newW)))
          }
          if (ySign !== 0) {
            const newH = Math.max(20, startH + (ev.clientY - startY) * ySign)
            img.style.height = `${newH}px`
            img.setAttribute('height', String(Math.round(newH)))
          }
          reposition()
        }

        const onUp = () => {
          document.removeEventListener('mousemove', onMove)
          document.removeEventListener('mouseup', onUp)
          emitCurrentHtml()
        }

        document.addEventListener('mousemove', onMove)
        document.addEventListener('mouseup', onUp)
      })
    })
  }

  quill.root.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null
    if (target?.tagName === 'IMG') {
      showOverlay(target as HTMLImageElement)
    } else {
      removeOverlay()
    }
  })

  quill.on('selection-change', (range: any) => {
    if (!range) {
      removeOverlay()
      return
    }
    for (const idx of [range.index, range.index - 1]) {
      if (idx < 0) continue
      try {
        const [leaf] = quill.getLeaf(idx)
        const node = leaf?.domNode as HTMLElement
        if (node?.tagName === 'IMG') {
          showOverlay(node as HTMLImageElement)
          return
        }
      } catch {
        // ignore
      }
    }
  })

  quill.on('text-change', () => {
    removeOverlay()
  })
}

const setupTableButton = (quill: any) => {
  const toolbarEl = quill.getModule('toolbar')?.container as HTMLElement | undefined
  if (!toolbarEl) return

  const formats = document.createElement('span')
  formats.className = 'ql-formats'

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.title = 'Insérer un tableau'
  btn.className = 'ql-table-btn'
  btn.innerHTML = `<svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
    <rect x="1" y="1" width="16" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <line x1="1" y1="6.5" x2="17" y2="6.5" stroke="currentColor" stroke-width="1.2"/>
    <line x1="1" y1="12" x2="17" y2="12" stroke="currentColor" stroke-width="1.2"/>
    <line x1="6.5" y1="1" x2="6.5" y2="17" stroke="currentColor" stroke-width="1.2"/>
    <line x1="12" y1="1" x2="12" y2="17" stroke="currentColor" stroke-width="1.2"/>
  </svg>`

  formats.appendChild(btn)
  toolbarEl.appendChild(formats)

  let pickerEl: HTMLElement | null = null

  const closePicker = () => {
    pickerEl?.remove()
    pickerEl = null
  }

  cleanupTablePicker = closePicker

  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (pickerEl) {
      closePicker()
      return
    }

    pickerEl = document.createElement('div')
    Object.assign(pickerEl.style, {
      position: 'fixed',
      background: '#fff',
      border: '1px solid #e2e8f0',
      borderRadius: '10px',
      padding: '10px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
      zIndex: '9999',
      userSelect: 'none'
    })

    const grid = document.createElement('div')
    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: 'repeat(8, 22px)',
      gap: '3px'
    })

    const label = document.createElement('div')
    Object.assign(label.style, {
      textAlign: 'center',
      fontSize: '11px',
      color: '#64748b',
      marginTop: '8px',
      fontFamily: 'inherit'
    })
    label.textContent = '1 × 1'

    const cells: HTMLElement[][] = []
    let hoverR = 1
    let hoverC = 1

    const highlight = (r: number, c: number) => {
      for (let rr = 1; rr <= 8; rr++) {
        for (let cc = 1; cc <= 8; cc++) {
          const on = rr <= r && cc <= c
          const cellEl = cells[rr]?.[cc]
          if (cellEl) {
            cellEl.style.background = on ? '#15493a' : '#f8fafc'
            cellEl.style.borderColor = on ? '#15493a' : '#d1d5db'
          }
        }
      }
      label.textContent = `${r} × ${c}`
    }

    for (let r = 1; r <= 8; r++) {
      cells[r] = []
      for (let c = 1; c <= 8; c++) {
        const cell = document.createElement('div')
        Object.assign(cell.style, {
          width: '22px',
          height: '22px',
          border: '1px solid #d1d5db',
          borderRadius: '3px',
          cursor: 'pointer',
          background: '#f8fafc',
          transition: 'background 0.08s'
        })
        cell.addEventListener('mouseover', () => {
          hoverR = r
          hoverC = c
          highlight(r, c)
        })
        cell.addEventListener('click', () => {
          closePicker()
          const tr = Array.from({ length: hoverR }, () =>
            `<tr>${Array.from({ length: hoverC }, () => '<td><p><br></p></td>').join('')}</tr>`
          ).join('')
          const html = `<table><tbody>${tr}</tbody></table><p><br></p>`
          const range = quill.getSelection(true)
          quill.clipboard.dangerouslyPasteHTML(range ? range.index : 0, html)
        })
        cells[r]![c] = cell
        grid.appendChild(cell)
      }
    }

    pickerEl.appendChild(grid)
    pickerEl.appendChild(label)
    document.body.appendChild(pickerEl)

    const rect = btn.getBoundingClientRect()
    pickerEl.style.top = `${rect.bottom + 6}px`
    pickerEl.style.left = `${rect.left}px`

    setTimeout(() => {
      document.addEventListener('click', function close() {
        closePicker()
        document.removeEventListener('click', close)
      })
    }, 0)
  })
}

onMounted(async () => {
  if (!import.meta.client || !editorContainer.value) return

  const Quill = (await import('quill')).default
  quillInstance = new Quill(editorContainer.value, {
    theme: 'snow',
    placeholder: props.placeholder,
    modules: {
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, 5, 6, false] }, { size: ['small', false, 'large', 'huge'] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ script: 'sub' }, { script: 'super' }],
          [{ color: [] }, { background: [] }],
          [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
          [{ align: [] }],
          ['blockquote', 'code-block'],
          ['link', 'image', 'video', 'clean']
        ],
        handlers: {
          image: () => {
            const input = document.createElement('input')
            input.setAttribute('type', 'file')
            input.setAttribute('accept', 'image/*')
            input.click()
            input.onchange = () => {
              const file = input.files?.[0]
              if (!file || !quillInstance) return
              const reader = new FileReader()
              reader.onload = (e) => {
                const range = quillInstance.getSelection(true)
                quillInstance.insertEmbed(range ? range.index : 0, 'image', e.target?.result)
                quillInstance.setSelection((range ? range.index : 0) + 1)
              }
              reader.readAsDataURL(file)
            }
          },
          video: () => {
            const url = prompt('Collez le lien de la vidéo (YouTube, Vimeo...)')
            if (!url || !quillInstance) return
            const range = quillInstance.getSelection(true)
            quillInstance.insertEmbed(range ? range.index : 0, 'video', url)
            quillInstance.setSelection((range ? range.index : 0) + 1)
          }
        }
      }
    }
  })

  if (props.modelValue) {
    quillInstance.clipboard.dangerouslyPasteHTML(props.modelValue)
  }

  quillInstance.on('text-change', () => {
    emitCurrentHtml()
  })

  setupImageResize(quillInstance)
  setupTableButton(quillInstance)
})

watch(() => props.modelValue, (newVal) => {
  if (!quillInstance || isInternalChange) return
  const currentHtml = quillInstance.root.innerHTML
  if ((newVal || '') !== currentHtml) {
    quillInstance.setContents([])
    if (newVal) {
      quillInstance.clipboard.dangerouslyPasteHTML(newVal)
    }
  }
})

onBeforeUnmount(() => {
  cleanupTablePicker?.()
  cleanupImageOverlay?.()
})
</script>

<style scoped>
.rich-editor-wrap {
  display: flex;
  flex-direction: column;
}

.rich-editor-quill {
  background: #f8fafc;
  font-family: inherit;
  font-size: 0.95rem;
}

:deep(.ql-toolbar.ql-snow) {
  border-radius: 12px 12px 0 0;
  border-color: #e2e8f0;
  background: #ffffff;
  font-family: inherit;
  padding: 10px 12px;
}

:deep(.ql-toolbar .ql-formats) {
  margin-right: 6px;
}

:deep(.ql-container.ql-snow) {
  border-radius: 0 0 12px 12px;
  border-color: #e2e8f0;
  transition: all 0.2s ease;
}

:deep(.ql-container.ql-snow.ql-focus) {
  background: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(var(--color-primary-rgb), 0.1);
}

:deep(.ql-editor) {
  min-height: 180px;
  line-height: 1.65;
}

:deep(.ql-editor img) {
  max-width: 100%;
  border-radius: 8px;
}

:deep(.ql-table-btn) {
  width: 28px !important;
  height: 24px !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  color: #444;
  cursor: pointer;
  background: none;
  border: none;
}

:deep(.ql-table-btn:hover) {
  color: #000;
}

:deep(.ql-editor table) {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5rem 0;
  table-layout: fixed;
}

:deep(.ql-editor td),
:deep(.ql-editor th) {
  border: 1px solid #cbd5e1;
  padding: 6px 10px;
}
</style>
