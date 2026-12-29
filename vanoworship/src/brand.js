import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Play } from 'lucide-react'

export const icon = (component,size=18) => renderToStaticMarkup(createElement(component, {
  size, strokeWidth:1.65, 'aria-hidden':true, ...(component === Play && {fill:'currentColor'}),
}))
export const mark = `<svg aria-hidden="true" width="36" viewBox="0 0 6 4" fill="currentColor">
  <path d="M0 0Q.42 0 .71.29T1 1V2.5a.5.5 0 0 0 1 0V1a1 1 0 0 1 1-1v.5c0 .64.92.67 1 .07C4.08 1.17 5 1.14 5 .5V0h1v3a1 1 0 0 1-1 1 1 1 0 0 0-2 0H1a1 1 0 0 1-1-1Z"/>
</svg>`
