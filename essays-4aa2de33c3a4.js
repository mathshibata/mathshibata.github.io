(() => {
 'use strict';
 const copy=document.querySelector('.quietcopy');
 if(copy&&window.pagesCopy)copy.hidden=false;
 const notice=document.getElementById('pages-status');
 document.querySelector('.story-links a')?.addEventListener('click',()=>{if(notice)notice.hidden=true;});
 const solution=document.querySelector('.ja-exercise details');
 if(!solution)return;
 let wasOpen=false;
 addEventListener('beforeprint',()=>{wasOpen=solution.open;solution.open=true;});
 addEventListener('afterprint',()=>{solution.open=wasOpen;});
})();
