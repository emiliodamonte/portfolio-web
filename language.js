/* The home entry remembers explicit choices. Deep links always honour their own language. */
try {
  if(localStorage.getItem('ed.locale')==='es' && location.pathname==='/'){
    location.replace('/es/'+location.search+location.hash)
  }
}catch{}
