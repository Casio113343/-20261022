import {createRoot} from 'react-dom/client'
import {Desk} from './pages/Desk'
import './theme.css'

const root = document.getElementById('root')
if (root) createRoot(root).render(<Desk online={location.protocol!=='file:'} />)
