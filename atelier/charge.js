window.charge=async()=>{for(const f of ['peinture','facades','decors','trains','fabrique','mapplat','carte','salonfab'])await new Promise(r=>{const s=document.createElement('script');s.src='/outil/'+f+'.js?'+Date.now();s.onload=r;document.head.append(s)});
window.TXT='あいうえおちゃほん本やどふで墨紙筆道めんラーメンカフェコンビニ茶のゆ屋麺さけうたはなみとかにりょび湯きくネオシツンカフェラメ酒〒祭さかな号車ピアノパアイスホテル大安売新春二三一ドアにごちゅういだもすし緑';await police(TXT);
window.voir=async(l,o={},f=FACA)=>{const c=[];for(const k of l)c.push(...Object.values(await aquarelle(f[k](),{x:-150,y:-300,w:300,h:310,ech:2,graine:k.length*7+k.charCodeAt(0),var:['j'],...o})));planche(...c)};
window.montre=async(L)=>{const c=[];for(const[i,o]of L)c.push(...Object.values(await aquarelle(i,{ech:1,var:['j'],...o})));planche(...c)}};
