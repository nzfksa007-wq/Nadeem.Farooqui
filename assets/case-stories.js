'use strict';
document.querySelectorAll('[data-story-explorer]').forEach(group=>{
 const buttons=[...group.querySelectorAll('[data-story-choice]')],keys=buttons.map(button=>button.dataset.storyChoice);
 function select(key){if(!keys.includes(key))return;buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.storyChoice===key)));group.querySelectorAll('[data-story-panel]').forEach(panel=>panel.hidden=panel.dataset.storyPanel!==key);group.querySelectorAll('[data-focus-key]').forEach(mark=>mark.classList.toggle('is-selected',mark.dataset.focusKey===key));}
 buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.storyChoice)));
 select(group.dataset.defaultChoice||keys[0]);
});