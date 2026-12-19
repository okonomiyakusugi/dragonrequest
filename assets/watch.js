setTimeout(function(){
  var s=document.getElementById('status');
  if(!window.DQ3_PLAY&&s&&/起動準備中|起動しています/.test(s.textContent)){
    s.textContent='ゲームの起動に時間がかかっています。Safariでページを再読み込みしてください。';
  }
},10000);
