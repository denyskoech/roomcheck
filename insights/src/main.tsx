import { createRoot } from 'react-dom/client';
import { Timeline } from './Timeline.tsx';
import './timeline.css';

const element = document.getElementById('readings');
if (element) createRoot(element).render(<Timeline />);
