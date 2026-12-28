import {createRoot} from 'react-dom/client';
import {LaptopPanel, type PanelPage} from './LaptopPortfolio';
import {CookieConsent} from '../components/CookieConsent';
import scene from './scene.html?raw';
import {startScene} from './scene.js';
import './studio.css';

const root = document.getElementById('root')!;
root.innerHTML = scene;
const dialog = document.createElement('dialog');
dialog.className = 'portfolio-panel';
dialog.setAttribute('aria-labelledby','panel-heading');
root.append(dialog);
const panelRoot = createRoot(dialog);
const consent = document.createElement('div');
root.append(consent);
createRoot(consent).render(<CookieConsent/>);
dialog.addEventListener('close',()=>panelRoot.render(null));
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});

function openPanel(page:PanelPage,index=0) {
  panelRoot.render(<LaptopPanel key={page+index} initialPage={page} index={index} close={()=>dialog.close()}/>);
  dialog.showModal();
}
startScene(openPanel);
