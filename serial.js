/* Order serial number shown everywhere instead of the plain order count. Same order = same serial on every page. */
(function(){window.dhSerial=function(id){const s=String(id??'').trim();if(!/^\d+$/.test(s))return s.replace(/-/g,'').slice(0,8).toUpperCase();
  const x=((Math.imul(Number(s)>>>0,2654435761)>>>0)^0x5A17C3E9)>>>0;return 'DH-'+x.toString(36).toUpperCase().padStart(7,'0')}})();
