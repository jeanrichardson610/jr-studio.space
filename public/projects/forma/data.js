/* global window */
/* eslint no-unused-vars: ["error", { "varsIgnorePattern": "^(EDITS|ARTICLES|product|imageUrl)$" }] */
/* Shared data exported through the two classic scripts. */
const PHOTOS = {
  hero:'5d2fbc958fc26385', soft:'4093e771bdc51f5f', catalog:'2605de98195314aa', room:'9379be72e3c7b745', gathering:'6f203a5c3152f42b', dining:'83a511ae745eda16',
  chair:'e0057643b622bc80', chairDetail:'a61097522e6bf255', linen:'bbbb7ac69cf36b84', timber:'68b1bc3d6cbb2e8e', marble:'07967a9081cb6d6f', making:'51353e3cc0f7cc10',
  woven:'ea0abeda55f4acbf', ochre:'f64a00e9d134eec8', globe:'5c8afaf1209d5cb8', clay:'4be1c0006164b297', ceramic:'bc8ff855838ec1db', overhead:'401bf79d3e02d915', linear:'efa52eac09cb6d47', floor:'9ed0a5064c6c6656', bowl:'4c3e52820e59b130', pendant:'83a0e0e2aa6a0fef', dome:'86f08ba589d2bf3b', threequarter:'03dc412f68b9675f', front:'f54a20bd7c4f529c'
};
const P = [
 ['globe','Globe table light',360,'Soft white · Metal','Lighting','Glass & metal','globe',true,'A quiet sphere of opal glass rests on a simple circular base. Diffused light brings warmth to a bedside, console or reading nook.'],
 ['chair','Sculptural chair',680,'Natural timber','Furniture','Timber','chair',true,'A sculptural silhouette, honest timber and thoughtful proportions. A seat for slow mornings and shared meals.'],
 ['clay','Clay vessel',125,'Textured clay','Objects','Ceramic & clay','clay',true,'An understated clay vessel with a tactile surface. Beautiful alone or alongside everyday objects.'],
 ['woven','Woven lounge chair',890,'Woven cord · Timber','Furniture','Textile & cord','woven',true,'Natural woven cord and a timber frame create an inviting seat for a moment of pause.'],
 ['pendant','Scallop pendant',420,'Bronzed metal','Lighting','Glass & metal','pendant',true,'A softly sculpted shade brings character and gentle light to gathering spaces.'],
 ['round','Round timber table',1240,'Natural timber','Furniture','Timber','room',true,'A welcoming round table for everyday rituals and shared meals.'],
 ['bowl','Low ceramic bowl',78,'Chalk ceramic','Objects','Ceramic & clay','bowl',true,'A simple low bowl with softly rounded edges, made for everyday rituals.'],
 ['ochre','Ochre lounge chair',960,'Warm ochre upholstery','Furniture','Textile & cord','ochre',true,'An inviting lounge chair with a warm palette and a generous seat.'],
 ['floor','Woven floor light',540,'Wicker · Metal','Lighting','Glass & metal','floor',false,'A softly diffused floor light with a natural woven texture.'],
 ['linear','Linear dining table',1180,'Timber · Satin steel','Furniture','Timber','linear',true,'A pared-back dining table with a warm timber surface and understated base.'],
 ['ceramic','Small ceramic vessel',85,'Soft beige ceramic','Objects','Ceramic & clay','ceramic',true,'A small ceramic form with a gentle matte finish.'],
 ['dome','Dome table light',285,'Opal shade · Metal','Lighting','Glass & metal','dome',true,'A soft dome of light for quiet corners and everyday spaces.']
].map(([id,name,price,material,category,filter,photo,stock,description])=>({id,name,price,material,category,filter,photo,stock,description}));
const EDITS=[
 {id:'quiet',name:'The quiet room',photo:'room',kicker:'THE LIVING EDIT',desc:'Natural textures, considered objects and the familiar warmth of everyday life.',products:['round','woven','clay','ceramic']},
 {id:'living',name:'Living & gathering',photo:'gathering',kicker:'THE LIVING COLLECTION',desc:'A collection made for moments together.',products:['chair','round','linear','woven']},
 {id:'light',name:'A softer glow',photo:'globe',kicker:'THE LIGHTING EDIT',desc:'Thoughtful lighting to shift the mood of a room.',products:['globe','pendant','dome','floor']},
 {id:'ritual',name:'Everyday rituals',photo:'clay',kicker:'THE OBJECTS EDIT',desc:'Small objects with a considered presence.',products:['clay','ceramic','bowl','globe']}
];
const ARTICLES=[
 {id:'making',name:'The beauty of making',photo:'making',kicker:'CRAFT & MATERIAL',desc:'An appreciation of the hands, tools and materials that shape everyday objects.',sections:[['The mark of the maker','The small variations of handmade objects tell their own story. Texture, grain and gentle irregularities invite us to look closer.','timber'],['Materials with meaning','Natural materials evolve with use. Timber, ceramic and stone carry the traces of everyday life, becoming more personal over time.','marble']]},
 {id:'linen',name:'A quieter kind of texture',photo:'linen',kicker:'MATERIAL NOTES',desc:'Natural fibers, soft surfaces and a little room to breathe.',sections:[['A tactile everyday','Linen softens over time. Its woven surface and gentle changes in tone are part of what makes it feel familiar.','soft'],['Layering with intention','Combine a few natural textures to bring warmth without adding visual noise.','chairDetail']]},
 {id:'gathering',name:'The ritual of gathering',photo:'gathering',kicker:'AT HOME',desc:'The simple pleasure of making space for the people we love.',sections:[['A place at the table','A table becomes the backdrop to routines, conversations and unhurried moments.','dining'],['Objects for everyday rituals','Keep the things you use close at hand, and let their materials speak for themselves.','ceramic']]}
];
const product=id=>P.find(p=>p.id===id);
const imageUrl=key=>window.FORMA_IMAGE_DATA?.[PHOTOS[key]]||'assets/images/'+PHOTOS[key]+'.png';
