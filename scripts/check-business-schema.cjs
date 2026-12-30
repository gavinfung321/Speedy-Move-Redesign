const {isDeepStrictEqual} = require('node:util');
const expectedBusiness = {
  '@id':'https://speedy-move.com/#business', '@type':'LocalBusiness',
  name:'Speedy Move', url:'https://speedy-move.com/',
  image:'https://speedy-move.com/wp-content/uploads/speedy-move-home-share.jpg',
  logo:'https://speedy-move.com/wp-content/uploads/2023/10/Junk-removal-Hong-Kong-2.png',
  telephone:'+85298477838', email:'info@speedy-move.com', areaServed:'Hong Kong',
  sameAs:['https://www.facebook.com/SpeedyMoveHK/','https://www.instagram.com/speedymovehk/','https://www.linkedin.com/company/speedymovehk/'],
  address:{
    '@type':'PostalAddress', streetAddress:'Room N, 9/F, Kwun Tong Industrial Centre, 460 Kwun Tong Road',
    addressLocality:'Kowloon', addressRegion:'Hong Kong', addressCountry:'HK'
  }
};

function checkBusiness(nodes,required,ok,home=false){
  let definitions=0, references=0;
  function visit(node){
    if(!node || typeof node!=='object')return;
    const types=[node['@type']].flat();
    if(types.includes('Organization')) ok(home && types.includes('LocalBusiness'),'Separate or misplaced Organization');
    if(types.includes('LocalBusiness')){
      definitions++;
      ok(!Object.hasOwn(node,'priceRange') && !Object.hasOwn(node.address || {},'postalCode'),'Unexpected priceRange or postalCode');
      for(const [key,value] of Object.entries(expectedBusiness))
        ok(isDeepStrictEqual(node[key],home && key==='@type' ? ['LocalBusiness','Organization'] : value),'Invalid LocalBusiness.'+key);
      ok(!node.aggregateRating && !node.foundingDate && !node.openingHours,'Unsupported business claim');
    } else if(node['@id']===expectedBusiness['@id']){
      references++;
      ok(Object.keys(node).length===1,'Conflicting business definition');
    }
    Object.values(node).forEach(visit);
  }
  visit(nodes);
  ok(definitions===Number(required),'Expected '+Number(required)+' business definitions, found '+definitions);
  ok(!references || definitions===1,'Unresolved business reference');
}
module.exports={expectedBusiness,checkBusiness};
