// Definițiile blocurilor, folosite și de pagină, și de worker: formă, textură, lumină, coliziuni.
// Valoarea unui bloc = id | (stare << 11). Fețe: 0 jos,1 sus,2 nord(-z),3 sud(+z),4 vest(-x),5 est(+x)
function SHARED(names){
const N=names.length,ID={};names.forEach((n,i)=>ID[n]=i);
const has=n=>n in ID;
const KIND=[
[/^(air|cave_air|void_air|barrier|light|structure_void|moving_piston)$/,'air'],
[/^(water|lava|bubble_column)$/,'fluid'],[/fire$/,'fire'],
[/(_stairs)$/,'stairs'],[/_slab$/,'slab'],[/_wall$/,'wall'],[/fence_gate$/,'gate'],[/fence$/,'fence'],
[/_trapdoor$/,'trap'],[/_door$/,'door'],[/(glass_pane|_bars)$/,'pane'],
[/(_carpet)$/,'carpet'],[/^(leaf_litter|wildflowers|pink_petals|lily_pad|frogspawn|resin_clump)$/,'flat'],
[/^snow$/,'layer'],[/_button$/,'button'],[/_pressure_plate$/,'plate'],
[/^(wall_torch|soul_wall_torch|redstone_wall_torch|copper_wall_torch)$/,'wtorch'],[/torch$/,'torch'],
[/^(ladder|vine|glow_lichen|sculk_vein|.*_wall_fan)$/,'side'],
[/^(rail|powered_rail|detector_rail|activator_rail)$/,'rail'],[/^redstone_wire$/,'wire'],[/^tripwire$/,'flat'],
[/^(repeater|comparator)$/,'gateplate'],[/^lever$/,'lever'],[/^tripwire_hook$/,'lever'],
[/wall_hanging_sign$/,'hsign'],[/hanging_sign$/,'hsign'],[/wall_sign$/,'wsign'],[/_sign$/,'sign'],
[/_bed$/,'bed'],[/(^|_)chest$/,'chest'],[/lantern$/,'lantern'],[/_chain$/,'chain'],
[/candle_cake$/,'cake'],[/^cake$/,'cake'],[/candle$/,'candle'],[/^(flower_pot|potted_.*)$/,'pot'],
[/_wall_banner$/,'wbanner'],[/_banner$/,'banner'],[/_wall_(skull|head)$/,'whead'],[/_(skull|head)$/,'head'],
[/campfire$/,'campfire'],[/^cactus$/,'cactus'],[/^(farmland|dirt_path)$/,'farm'],
[/anvil$/,'anvil'],[/^enchanting_table$/,'etable'],[/^stonecutter$/,'half'],[/^daylight_detector$/,'low'],[/^(sculk_sensor|calibrated_sculk_sensor|sculk_shrieker)$/,'half'],
[/cauldron$/,'cauldron'],[/^composter$/,'cauldron'],[/^hopper$/,'hopper'],[/^lectern$/,'lectern'],[/^brewing_stand$/,'brew'],[/^bell$/,'bell'],[/^grindstone$/,'grind'],
[/^end_rod$/,'rod'],[/lightning_rod$/,'rod'],[/^(nether_portal)$/,'portal'],[/^(end_portal|end_gateway)$/,'eport'],[/^end_portal_frame$/,'eframe'],
[/^conduit$/,'mini'],[/^(heavy_core|dried_ghast)$/,'mini'],[/_egg$/,'mini'],[/^(decorated_pot)$/,'fat'],[/^scaffolding$/,'scaf'],
[/_shelf$/,'shelf'],[/_golem_statue$/,'statue'],[/^(piston|sticky_piston)$/,'piston'],[/^piston_head$/,'phead'],
[/^bamboo$/,'thin'],[/^(chorus_plant)$/,'chor'],[/^(chorus_flower|slime_block|honey_block)$/,'cube'],
[/^big_dripleaf$/,'drip'],[/^(wheat|carrots|potatoes|beetroots|nether_wart|torchflower_crop|pitcher_crop)$/,'crop'],[/^cocoa$/,'mini'],
[/^(cobweb|.*_sapling|short_grass|tall_grass|fern|large_fern|dead_bush|bush|red_shrub|short_dry_grass|tall_dry_grass|firefly_bush|cactus_flower|dandelion|golden_dandelion|poppy|blue_orchid|allium|azure_bluet|.*_tulip|oxeye_daisy|cornflower|lily_of_the_valley|wither_rose|torchflower|.*_eyeblossom|sunflower|lilac|rose_bush|peony|pitcher_plant|spore_blossom|brown_mushroom|red_mushroom|shelf_mushroom|sugar_cane|bamboo_sapling|seagrass|tall_seagrass|kelp|kelp_plant|sea_pickle|hanging_roots|big_dripleaf_stem|small_dripleaf|cave_vines|cave_vines_plant|sweet_berry_bush|.*_stem_plant|pumpkin_stem|attached_pumpkin_stem|melon_stem|attached_melon_stem|.*_coral|.*_coral_fan|pale_hanging_moss|.*_amethyst_bud|amethyst_cluster|pointed_dripstone|sulfur_spike|icicle|ice_crystal|.*_fungus|.*_roots|nether_sprouts|weeping_vines.*|twisting_vines.*|mangrove_propagule|azalea|flowering_azalea|.*eaf_pile)$/,'cross'],
];
const kind=names.map(n=>{if(n=='mangrove_roots'||n=='muddy_mangrove_roots')return'cube';if(/shulker_box$|command_block/.test(n))return'cube';for(const[r,k]of KIND)if(r.test(n))return k;return'cube'});
// ---- texturi: 'model@bloc-din-care-iau-culoarea'
const W=n=>{const m=n.match(/^(?:stripped_)?(pale_oak|dark_oak|oak|spruce|birch|jungle|acacia|mangrove|cherry|poplar|bamboo|crimson|warped)_/);return m?m[1]+'_planks':'oak_planks'};
const TR=[
[/^grass_block$/,n=>({t:'grasstop',b:'dirt@dirt',s:'grassside@dirt'})],
[/^(podzol|mycelium)$/,n=>({t:'speck',b:'dirt@dirt',s:'capside'})],[/nylium$/,n=>({t:'speck',b:'nether@netherrack',s:'capside'})],
[/^dirt_path$/,n=>({t:'path',b:'dirt@dirt',s:'dirt@dirt'})],[/^farmland$/,n=>({t:'farm@dirt',b:'dirt@dirt',s:'dirt@dirt'})],
[/^(coarse_dirt|rooted_dirt|dirt|mud|sculk|soul_soil|clay)$/,'dirt'],[/^(sand|red_sand|suspicious_sand|.*concrete_powder)$/,'sand'],[/^(gravel|suspicious_gravel)$/,'gravel'],[/^soul_sand$/,'soul'],
[/^(snow_block|snow|powder_snow)$/,'snow'],[/^(ice|frosted_ice|brittle_ice|packed_ice|blue_ice)$/,'ice'],
[/^water$|^bubble_column$|water_cauldron/,'water'],[/^lava$/,'lava'],
[/_ore$/,'ore'],[/^ancient_debris$/,n=>({a:'debris',t:'ringtop',b:'ringtop'})],[/^(raw_.*_block)$/,'rawblock'],[/^redstone_block$|^lapis_block$/,'rawblock'],[/^(iron_block|gold_block|diamond_block|emerald_block|netherite_block|coal_block)$/,'metal'],
[/chiseled_bookshelf/,n=>({f:'cbooks',a:'planks'})],[/^bookshelf$/,n=>({a:'books',t:'planks@oak_planks',b:'planks@oak_planks'})],
[/(log|stem)$/,n=>/pumpkin|melon|dripleaf/.test(n)?{a:'stem'}:/mushroom/.test(n)?{a:'smooth'}:({a:/^stripped/.test(n)?'strip':/birch/.test(n)?'birch':'bark',t:'logtop@'+W(n),b:'logtop@'+W(n),ax:1})],
[/bamboo_block$/,n=>({a:'bambooblk',t:'logtop',b:'logtop',ax:1})],
[/(_wood|_hyphae)$/,n=>({a:/^stripped/.test(n)?'strip':/birch/.test(n)?'birch':'bark'})],
[/bamboo_mosaic/,'mosaic'],[/leaves$|^azalea$|^flowering_azalea$/,n=>({a:/cherry|flowering/.test(n)?'leavesf':'leaves'})],
[/_door$/,n=>({a:/iron|copper/.test(n)?'mdoor':'door'})],[/_trapdoor$/,n=>({a:/iron|copper/.test(n)?'mtrap':'trap'})],
[/_shelf$/,n=>({a:'planks@'+W(n)})],
[/(stained_glass|^glass|tinted_glass|glass_pane)$/,n=>({a:/stained|tinted/.test(n)?'sglass':'glass'})],
[/_bars$/,'bars'],[/_chain$/,'chain'],[/lantern$/,n=>({a:n=='sea_lantern'?'glow':n=='jack_o_lantern'?'pumpkin':'lantern'})],[/froglight|glowstone|shroomlight/,'glow'],
[/_glazed_terracotta$/,'glazed'],[/_wool|_carpet|_cushion/,'wool'],[/_banner$/,'wool'],[/_bed$/,'wool'],
[/chiseled|creaking_heart/,'chisel'],
[/cut_copper/,'cut'],[/copper_grate/,'grate'],[/copper_bulb/,'bulb'],
[/(polished|smooth|cut)_.*(slab|stairs|wall)$/,n=>/brick/.test(n)?{a:'bricks'}:{a:'polished'}],
[/cracked.*(brick|tile)/,'cbricks'],[/deepslate_tile/,'tiles'],[/(brick|bricks)(_stairs|_slab|_wall|_fence)?$/,n=>({a:/^(brick|bricks|nether_brick|red_nether|resin|mud|cinnabar|polished_calcite)/.test(n)?'smallbricks':'bricks'})],
[/^(mossy_)?cobble|cobblestone/,'cobble'],[/cobbled/,'cobble'],
[/^(deepslate|reinforced_deepslate)$/,n=>({a:'slate',t:'stone',b:'stone',ax:1})],[/infested_deepslate/,'slate'],
[/^(basalt|polished_basalt|bone_block|hay_block|quartz_pillar|purpur_pillar|calcite_pillar)$/,n=>({a:n=='hay_block'?'hay':'pillar',t:'ringtop',b:'ringtop',ax:1})],
[/^polished|^smooth_|^lodestone/,'polished'],
[/sandstone/,n=>({a:/cut/.test(n)?'polished':'sandstone',t:'smooth',b:'smooth'})],
[/planks|^(oak|spruce|birch|jungle|acacia|dark_oak|pale_oak|mangrove|cherry|poplar|bamboo|crimson|warped|petrified_oak)_/,n=>({a:'planks@'+(n=='petrified_oak_slab'?'oak_planks':n.endsWith('sapling')?n:W(n))})],
[/terracotta|_concrete/,'smooth'],[/_shulker_box$|^shulker_box$/,n=>({a:'shulk',t:'ringtop',b:'smooth'})],
[/^(prismarine)/,'cobble'],[/dark_prismarine/,'tiles'],[/purpur|end_stone_bricks/,'tiles'],
[/quartz|calcite/,'smooth'],[/^netherrack/,'nether'],[/magma_block/,'magma'],[/wart_block/,'nether'],[/^end_stone$/,'endstone'],
[/^crafting_table$/,n=>({t:'ctop',b:'planks@oak_planks',a:'cside@oak_planks'})],
[/^(furnace|blast_furnace|smoker)$/,n=>({f:'furnace',a:'frame',t:'polished',b:'polished'})],
[/^(dispenser|dropper|crafter)$/,n=>({f:'mouth',a:'frame',t:'polished',b:'polished'})],[/^observer$/,n=>({f:'obs',k:'dotred',a:'frame'})],
[/^(piston|sticky_piston)$/,n=>({f:n[0]=='p'?'planks@oak_planks':'slimetop',k:'cobble@cobblestone',a:'piston'})],[/piston_head/,'planks@oak_planks'],
[/chest$/,'chest'],[/^barrel$/,n=>({a:'barrel',t:'logtop',b:'logtop'})],
[/^(pumpkin|carved_pumpkin)$/,n=>({a:'gourd',t:'gourdtop',b:'gourdtop',f:n[0]=='c'?'pumpkin':'gourd'})],[/^melon$/,n=>({a:'gourd',t:'gourd'})],
[/^cactus$/,n=>({a:'cactus',t:'gourdtop',b:'gourdtop'})],[/^tnt$/,n=>({a:'tnt',t:'tnttop',b:'polished'})],
[/^(smithing_table|cartography_table|fletching_table|loom|note_block|jukebox)$/,n=>({a:'cside',t:'worktop',b:'planks@oak_planks'})],
[/^enchanting_table$/,n=>({a:'etable',t:'etop',b:'obs2@obsidian'})],[/obsidian/,'obs2'],[/^respawn_anchor$/,n=>({a:'obs2',t:'portal@nether_portal',b:'obs2'})],
[/bee_nest|beehive/,n=>({f:'mouth',a:'hive',t:'logtop',b:'logtop'})],[/honeycomb/,'comb'],[/^(slime_block|honey_block)$/,'slime'],
[/sponge/,'sponge'],[/spawner|vault/,'grate'],[/redstone_lamp|beacon/,'lamp'],[/^target$/,'target'],
[/^redstone_wire$/,'wire'],[/^(powered_rail|detector_rail|activator_rail)$/,'railp'],[/^rail$/,'rail'],[/^ladder$/,'ladder'],
[/^(vine|glow_lichen|sculk_vein)$/,'vine'],[/fan$/,'fern'],
[/torch$/,n=>({a:'torch'})],[/fire$/,'fire'],[/^(nether_portal)$/,'portal'],[/^(end_portal|end_gateway)$/,'stars'],
[/^end_portal_frame$/,n=>({a:'endstone@end_stone',t:'eframe'})],
[/^cobweb$/,'web'],[/sapling|propagule/,'sapling'],[/^(tall_grass|tall_seagrass|tall_dry_grass)$/,n=>({a:'grassup',k:'grasslo'})],[/^large_fern$/,n=>({a:'fern',k:'fernlo'})],[/^sunflower$/,n=>({a:'sunfl',k:'stemlo'})],[/^(short_grass|tall_grass|seagrass|tall_seagrass|short_dry_grass|tall_dry_grass|nether_sprouts|crimson_roots|warped_roots|hanging_roots)$/,'grass'],[/fern/,'fern'],
[/dead_bush|red_shrub/,'twig'],[/^bush$|firefly_bush|sweet_berry/,'bush'],
[/^(sunflower|oxeye_daisy|azure_bluet|wildflowers|pink_petals|dandelion|golden_dandelion|cactus_flower|spore_blossom|chorus_flower)$/,n=>({a:/wildflowers|pink_petals/.test(n)?'petals':'daisy'})],[/tulip|open_eye|closed_eye|torchflower$|pitcher_plant/,'tulip'],
[/poppy|rose|cornflower|orchid|allium|lilac|peony|lily_of/,n=>({a:/lilac|rose_bush|peony/.test(n)?'tallflower':'flower'})],
[/^(brown_mushroom|red_mushroom|shelf_mushroom|crimson_fungus|warped_fungus)$/,'shroom'],[/mushroom_block$/,'shroomblk'],
[/sugar_cane|^bamboo$|kelp|dripleaf_stem|bamboo_sapling/,'cane'],[/_vines|hanging_moss/,'hang'],[/^(lily_pad|big_dripleaf)$/,'pad'],[/leaf_litter|frogspawn|resin_clump/,'litter'],
[/^(wheat)$/,'wheat'],[/^(carrots|potatoes|beetroots|nether_wart|.*_crop|pumpkin_stem|melon_stem|attached.*)$/,'cropgen'],
[/coral$/,'coral'],[/amethyst_bud|cluster|crystal/,'cluster'],[/pointed|spike|icicle/,'spike'],[/amethyst/,'crystal'],
[/^sea_pickle|small_dripleaf/,'bush'],[/moss|sculk/,'moss'],[/^bedrock$/,'cobble'],
[/command_block|structure_block|jigsaw|test/,'command'],[/scaffolding/,'scaf'],[/copper/,'smoothn'],[/candle/,'smooth'],[/cake/,n=>({a:'cakes',t:'caket',b:'smooth'})],
[/^(potted_|flower_pot)/,'smooth@terracotta'],[/composter/,'planks@oak_planks'],[/head$|skull$/,'smoothn'],[/dried_kelp/,'grate'],
[/straw/,'hay'],[/anvil|cauldron|hopper|grindstone|bell|stonecutter/,'smoothn'],[/lectern|daylight/,'planks@oak_planks'],[/repeater|comparator/,'polished@smooth_stone'],
[/^(stone|andesite|diorite|granite|tuff|infested_stone|blackstone|gilded_blackstone|sulfur|cinnabar|potent_sulfur|dripstone_block|dried_ghast|.*coral_block)/,'stone'],
];
const pats=[],PI={};const pat=n=>{if(!(n in PI)){PI[n]=pats.length;pats.push(n)}return PI[n]};['hide','patch','fleece'].forEach(pat);
['crack0','crack1','crack2','crack3','crack4','crack5','white','smooth','smoothn'].forEach(pat);
const tex=new Uint16Array(N*8),tpal=new Uint16Array(N*8),axis=new Uint8Array(N),hasF=new Uint8Array(N);// 0..5 fețe, 6 față, 7 spate
names.forEach((n,i)=>{let r='stone';for(const[re,v]of TR)if(re.test(n)){r=typeof v=='function'?v(n):v;break}
 if(typeof r=='string')r={a:r};const a=r.a||r.s;const S=[r.b||a,r.t||a,r.s||a,r.s||a,r.s||a,r.s||a,r.f||r.s||a,r.k||r.s||a];axis[i]=r.ax?1:0;hasF[i]=r.f?1:0;
 S.forEach((q,f)=>{const[p,c]=q.split('@');tex[i*8+f]=pat(p);tpal[i*8+f]=c&&has(c)?ID[c]:i})});
// ---- proprietăți
const opaque=new Uint8Array(N),solid=new Uint8Array(N),trans=new Uint8Array(N),tint=new Uint8Array(N),atten=new Uint8Array(N),replace=new Uint8Array(N),gravity=new Uint8Array(N);
const nosol=new Set(['air','fluid','fire','cross','crop','torch','wtorch','rail','wire','button','plate','sign','wsign','hsign','lever','portal','eport','banner','wbanner','flat','carpet','side']);
names.forEach((n,i)=>{const k=kind[i];const see=/glass|^ice$|frosted_ice|brittle_ice|slime_block|honey_block|spawner|grate|vault|^beacon|roots$/.test(n),lv=/leaves/.test(n);
 opaque[i]=k=='cube'&&!see&&!lv&&n!='chorus_flower'||k=='piston'?1:0;
 solid[i]=nosol.has(k)?(n=='ladder'||/carpet/.test(n)?1:0):1;if(/^(powder_snow)$/.test(n))solid[i]=0;
 trans[i]=/stained_glass|tinted_glass|^ice$|frosted|brittle|slime_block|honey_block|^water|nether_portal|bubble/.test(n)&&n!='water_cauldron'?1:0;
 atten[i]=opaque[i]||k=='farm'||n=='tinted_glass'?15:lv||k=='fluid'||/^ice|cobweb|slime|honey/.test(n)?1:0;
 replace[i]=k=='air'||k=='fluid'||k=='fire'||/^(short_grass|tall_grass|fern|large_fern|dead_bush|snow|seagrass|tall_seagrass|short_dry_grass|tall_dry_grass|vine|leaf_litter|crimson_roots|warped_roots|nether_sprouts|bush)$/.test(n)?1:0;
 gravity[i]=/^(sand|red_sand|gravel|suspicious_.*|.*concrete_powder|.*anvil|dragon_egg)$/.test(n)?1:0;
 // 1 iarbă, 2 frunze, 3 apă, 4 iarbă pe margine
 tint[i]=/^(short_grass|tall_grass|fern|large_fern|sugar_cane|bush|potted_fern)$/.test(n)?1:n=='grass_block'?4:/^(oak|jungle|acacia|dark_oak|mangrove)_leaves$|^vine$|^lily_pad$/.test(n)?2:/^water|bubble_col/.test(n)?3:0});
const L0={lava:15,fire:15,soul_fire:10,glowstone:15,jack_o_lantern:15,beacon:15,sea_lantern:15,end_portal:15,end_gateway:15,conduit:15,lantern:15,soul_lantern:10,shroomlight:15,torch:14,wall_torch:14,copper_torch:14,copper_wall_torch:14,end_rod:14,soul_torch:10,soul_wall_torch:10,campfire:15,soul_campfire:10,nether_portal:11,crying_obsidian:10,magma_block:3,ochre_froglight:15,verdant_froglight:15,pearlescent_froglight:15,lava_cauldron:15,enchanting_table:7,ender_chest:7,glow_lichen:7,vault:6,trial_spawner:4,cave_vines:14,cave_vines_plant:14,amethyst_cluster:5,large_amethyst_bud:4,medium_amethyst_bud:2,brown_mushroom:1,brewing_stand:1,dragon_egg:1,sculk_catalyst:6,firefly_bush:2,sea_pickle:12,light:15,open_eyeblossom:3,respawn_anchor:7,redstone_torch:7,redstone_wall_torch:7,ice_crystal:5};
const emitV=v=>{const i=v&2047,m=v>>11,n=names[i],k=kind[i];if(n===undefined)return 0;
 if(/redstone_(wall_)?torch/.test(n))return m&16?0:7;if(n=='redstone_lamp')return m&1?15:0;if(/furnace$|smoker/.test(n))return m&4?13:0;
 if(k=='candle')return m&4?3*((m&3)+1):0;if(/candle_cake/.test(n))return 3;if(/copper_bulb/.test(n))return m&1?(/oxid/.test(n)?4:/weath/.test(n)?8:/expo/.test(n)?12:15):0;
 if(/copper_lantern/.test(n))return 15;if(/campfire/.test(n)&&m&4)return 0;return L0[n]||0};
const EM=new Uint8Array(65536);for(let i=0;i<N;i++)for(let m=0;m<32;m++)EM[i|m<<11]=emitV(i|m<<11);
// ---- forme (cutii în 1/16 de bloc)
const rot=(b,f)=>{const[x0,y0,z0,x1,y1,z1]=b,r=b.slice(6);return f==0?b:f==1?[16-z1,y0,x0,16-z0,y1,x1,...r]:f==2?[16-x1,y0,16-z1,16-x0,y1,16-z0,...r]:[z0,y0,16-x1,z1,y1,16-x0,...r]};
const rots=(a,f)=>a.map(b=>rot(b,f));const P=pat,I=n=>ID[n]||0;
const orient6=(b,d)=>{// forma de bază e cu fața în sus
 const[x0,y0,z0,x1,y1,z1]=b,r=b.slice(6);return d==1?b:d==0?[x0,16-y1,z0,x1,16-y0,z1,...r]:d==3?[x0,z0,y0,x1,z1,y1,...r]:d==2?[x0,z0,16-y1,x1,z1,16-y0,...r]:d==5?[y0,x0,z0,y1,x1,z1,...r]:[16-y1,x0,z0,16-y0,x1,z1,...r]};
const FULL=[[0,0,0,16,16,16]],DIRS=[[0,0,1],[-1,0,0],[0,0,-1],[1,0,0]];
const conn=(id,v)=>{const j=v&2047,a=kind[id],b=kind[j];if(!j)return false;if(opaque[j]&&!/leaves|pumpkin|melon/.test(names[j]))return true;if(a=='fence')return b=='fence'||b=='gate';if(a=='pane')return b=='pane'||b=='wall'||/glass/.test(names[j]);if(a=='wall')return b=='wall'||b=='gate'||b=='pane';return false};
const wireC=v=>{const j=v&2047,n=names[j];return/^redstone_|^(repeater|comparator|lever|observer|daylight_detector|target|tripwire_hook)$|_button$|_plate$|detector_rail/.test(n)};
const CP=v=>names[v&2047].match(/^(crimson|warped)/)?1:0;
function boxes(v,get,col){const i=v&2047,m=v>>11,k=kind[i],n=names[i],f=m&3;get=get||(()=>0);
 switch(k){
 case'cube':case'piston':if(k=='piston'&&m&8)return[orient6([0,0,0,16,12,16],m&7)];return FULL;
 case'air':case'fluid':return[];
 case'phead':return[orient6([0,12,0,16,16,16],m&7),orient6([6,-4,6,10,12,10],m&7)];
 case'slab':return f==0?[[0,0,0,16,8,16]]:f==1?[[0,8,0,16,16,16]]:FULL;
 case'stairs':{const up=m&4,a=up?8:0,o=[[0,a,0,16,a+8,16]],y=up?0:8;
  const same=(d)=>{const q=get(DIRS[d][0],0,DIRS[d][2]);return kind[q&2047]=='stairs'&&((q>>11)&4)==(m&4)?(q>>11)&3:-1};
  const back=(f+2)&3,L=(f+1)&3,R=(f+3)&3;const qb=same(back),qf=same(f);let h;// colțuri
  const Q=(d1,d2)=>{const b=[0,y,0,16,y+8,16];for(const d of[d1,d2]){const[dx,,dz]=DIRS[d];if(dx<0)b[3]=8;if(dx>0)b[0]=8;if(dz<0)b[5]=8;if(dz>0)b[2]=8}return b};
  if(qb==L)h=[Q(back,R)];else if(qb==R)h=[Q(back,L)];else if(qf==L)h=[Q(back,back),Q(f,R)];else if(qf==R)h=[Q(back,back),Q(f,L)];else h=[Q(back,back)];
  return o.concat(h)}
 case'fence':case'wall':case'pane':{const w=k=='fence'?2:k=='wall'?4:1,o=[],H=col&&k!='pane'?24:16;const c=DIRS.map(d=>conn(i,get(d[0],0,d[2])));const cnt=c.filter(Boolean).length;
  if(k=='pane'){if(!cnt)return[[7,0,0,9,16,16],[0,0,7,16,16,9]];o.push([7,0,7,9,16,9])}
  else if(!(k=='wall'&&cnt==2&&(c[0]&&c[2]||c[1]&&c[3])&&!get(0,1,0)))o.push([8-w,0,8-w,8+w,H,8+w]);
  DIRS.forEach((d,q)=>{if(!c[q])return;const r=k=='fence'?(col?[[1,0,H]]:[[1,6,9],[1,12,15]]):k=='wall'?[[3,0,col?H:14]]:[[1,0,16]];for(const[t,a,b]of r)o.push(d[2]>0?[8-t,a,8,8+t,b,16]:d[2]<0?[8-t,a,0,8+t,b,8]:d[0]<0?[0,a,8-t,8,b,8+t]:[8,a,8-t,16,b,8+t])});return o}
 case'gate':{const o=m&8;if(o&&col)return[];return rots(o?[[0,5,7,2,16,9],[14,5,7,16,16,9],[0,6,0,2,9,7],[14,6,0,16,9,7],[0,12,0,2,15,7],[14,12,0,16,15,7]]:[[0,5,7,2,16,9],[14,5,7,16,16,9],[2,6,7,14,9,9],[2,12,7,14,15,9],[6,9,7,10,12,9]],f).map(b=>(col&&(b[4]=24),b))}
 case'door':return rots([[0,0,0,16,16,3]],m&8?(f+(m&16?3:1))&3:f);
 case'trap':return m&8?rots([[0,0,0,16,16,3]],f):[m&4?[0,13,0,16,16,16]:[0,0,0,16,3,16]];
 case'carpet':return[[0,0,0,16,1,16]];case'flat':return col?[]:[[0,0.2,0,16,0.25,16]];
 case'layer':return[[0,0,0,16,2*((m&7)+1),16]];
 case'button':{const t=m&16?1:2,q=(m>>2)&3;return q==1?[[5,0,6,11,t,10]]:q==2?[[5,16-t,6,11,16,10]]:rots([[5,6,0,11,10,t]],f)}
 case'plate':return[[1,0,1,15,m&1||m>>1?0.5:1,15]];
 case'torch':return[[7,0,7,9,10,9]];case'wtorch':return rots([[7,3,1,9,13,3]],f);
 case'side':return rots([[0,0,0,16,16,0.8]],f);
 case'rail':case'wire':return[[0,0.2,0,16,0.3,16]];
 case'gateplate':{const on=n=='repeater'?m&16:m&16,p=P('torch'),r=I(on?'redstone_torch':'coal_block'),d=n=='repeater'?(m>>2)&3:0;const t=(x,z)=>[x,2,z,x+2,7,z+2,P('smooth'),I(on?'redstone_block':'netherite_block')];
  return rots(n=='repeater'?[[0,0,0,16,2,16],t(7,12),t(7,8-d*2)]:[[0,0,0,16,2,16],t(4,3),t(10,3),[7,2,12,9,m&4?6:4,14,P('smooth'),I(m&4?'redstone_block':'netherite_block')]],f)}
 case'lever':{const q=(m>>2)&3,on=m&16,c=P('cobble'),cc=I('cobblestone'),w=I('oak_planks'),pl=P('planks');return q==1?[[5,0,4,11,3,12,c,cc],on?[7,3,10,9,11,12,pl,w]:[7,3,4,9,11,6,pl,w]]:rots([[5,4,0,11,12,3,c,cc],on?[7,3,3,9,5,11,pl,w]:[7,11,3,9,13,11,pl,w]],f)}
 case'sign':return rots([[7,0,7,9,8,9],[0,8,7,16,16,9]],f);case'wsign':return rots([[0,4,0,16,12,2]],f);case'hsign':return rots([[1,0,7,15,10,9],[3,10,7,4,16,8],[12,10,7,13,16,8]],f);
 case'bed':{const w=P('planks'),o=I('oak_planks'),wh=I('white_wool');return rots(m&4?[[0,3,0,16,9,16],[0,0,0,3,3,3,w,o],[13,0,0,16,3,3,w,o],[1,9,1,15,10,8,P('wool'),wh]]:[[0,3,0,16,9,16],[0,0,13,3,3,16,w,o],[13,0,13,16,3,16,w,o]],f)}
 case'chest':return rots([[1,0,1,15,10,15],[1,10,1,15,14,15],[7,7,15,9,11,16,P('smooth'),I('iron_block')]],f);
 case'lantern':if(n=='sea_lantern'||n=='jack_o_lantern')return FULL;return m&1?[[5,1,5,11,8,11],[6,8,6,10,10,10],[7,10,7,9,16,9,P('chain'),I('iron_chain')]]:[[5,0,5,11,7,11],[6,7,6,10,9,10]];
 case'chain':return[m==1?[0,6.5,6.5,16,9.5,9.5]:m==2?[6.5,6.5,0,9.5,9.5,16]:[6.5,0,6.5,9.5,16,9.5]];
 case'cake':{const o=[[1+(m&7)*2,0,1,15,8,15]];if(n!='cake')o.push([7,8,7,9,14,9,P('smooth'),I(n.replace('_cake',''))]);return o}
 case'candle':{const c=[[7,0,7,9,6,9],[4,0,9,6,5,11],[10,0,5,12,4,7],[9,0,10,11,3,12]].slice(0,f+1);return m&4?c.concat(c.map(b=>[b[0]+.5,b[4],b[2]+.5,b[3]-.5,b[4]+2,b[5]-.5,P('white'),I('torch')])):c}
 case'pot':return[[5,0,5,11,6,11]];
 case'banner':return rots([[7,0,7,9,28,9,P('planks'),I('oak_planks')],[1,4,9,15,28,10]],f);case'wbanner':return rots([[1,-12,0,15,14,1]],f);
 case'head':return rots([[4,0,4,12,8,12]],f);case'whead':return rots([[4,4,0,12,12,8]],f);
 case'campfire':{const w=P('bark'),o=I('oak_log');return[[1,0,0,5,4,16,w,o],[11,0,0,15,4,16,w,o],[0,3,1,16,7,5,w,o],[0,3,11,16,7,15,w,o],[5,0,5,11,1,11,P('magma'),I('magma_block')]]}
 case'cactus':return[[1,0,1,15,16,15]];case'farm':return[[0,0,0,16,15,16]];
 case'anvil':return rots([[2,0,2,14,4,14],[4,4,5,12,10,11],[0,10,3,16,16,13]],f);
 case'etable':return[[0,0,0,16,12,16]];case'half':return[[0,0,0,16,9,16]];case'low':return[[0,0,0,16,6,16]];
 case'cauldron':{const o=[[0,0,0,16,3,16],[0,3,0,16,16,2],[0,3,14,16,16,16],[0,3,2,2,16,14],[14,3,2,16,16,14]];if(/_cauldron/.test(n))o.push([2,3,2,14,15,14,P(/lava/.test(n)?'lava':/water/.test(n)?'smooth':'snow'),I(/lava/.test(n)?'lava':/water/.test(n)?'water':'snow_block')]);else if(n=='composter'&&m)o.push([2,3,2,14,2+Math.min(m,7)*2,14,P('dirt'),I('podzol')]);return o}
 case'hopper':return[[0,10,0,16,16,16],[4,4,4,12,10,12],[6,0,6,10,4,10]];
 case'lectern':return rots([[0,0,0,16,2,16],[4,2,4,12,13,12],[0,13,1,16,16,15]],f);
 case'brew':return[[7,2,7,9,14,9,P('smooth'),I('gold_block')],[1,0,1,7,2,7],[9,0,1,15,2,7],[5,0,9,11,2,15]];
 case'bell':return[[4,4,4,12,6,12,P('metal'),I('gold_block')],[5,6,5,11,13,11,P('metal'),I('gold_block')],[7,13,0,9,15,16]];
 case'grind':return rots([[2,0,6,4,10,10,P('bark'),I('dark_oak_log')],[12,0,6,14,10,10,P('bark'),I('dark_oak_log')],[4,4,2,12,16,14]],f);
 case'rod':return[orient6([7,0,7,9,16,9],m&7||1),orient6([5,0,5,11,2,11],m&7||1)];
 case'portal':return[m&1?[6,0,0,10,16,16]:[0,0,6,16,16,10]];case'eport':return[[0,10,0,16,12,16]];case'eframe':return m&4?[[0,0,0,16,13,16],[4,13,4,12,16,12,P('smooth'),I('emerald_block')]]:[[0,0,0,16,13,16]];
 case'mini':return n=='dragon_egg'?[[2,0,2,14,4,14],[1,4,1,15,9,15],[3,9,3,13,13,13],[5,13,5,11,16,11]]:n=='cocoa'?rots([[5,5,0,11,13,3+f]],f):n=='turtle_egg'?[[4,0,4,8,6,8],[9,0,8,12,5,11],[10,0,3,13,4,6],[4,0,10,7,4,13]].slice(0,(m&3)+1):[[4,0,4,12,8,12]];
 case'fat':return[[1,0,1,15,16,15],[5,16,5,11,19,11]];case'scaf':return[[0,14,0,16,16,16],[0,0,0,2,14,2],[14,0,0,16,14,2],[0,0,14,2,14,16],[14,0,14,16,14,16]];
 case'shelf':return rots([[0,0,0,16,16,3],[0,0,3,16,3,6],[0,13,3,16,16,6]],f);
 case'statue':return rots([[5,0,6,11,5,10],[4,5,5,12,11,11],[5,11,5,11,16,11],[7,16,7,9,19,9]],f);
 case'thin':return[[6.5,0,6.5,9.5,16,9.5]];
 case'chor':{const o=[[4,4,4,12,12,12]];[[0,-1,0,4,0,4,12,4,12],[0,1,0,4,12,4,12,16,12],[0,0,-1,4,4,0,12,12,4],[0,0,1,4,4,12,12,12,16],[-1,0,0,0,4,4,4,12,12],[1,0,0,12,4,4,16,12,12]].forEach(([x,y,z,...b])=>{const j=names[get(x,y,z)&2047];if(/chorus|end_stone/.test(j))o.push(b)});return o}
 case'drip':return[[0,11,0,16,15,16]];
 case'cross':case'crop':case'fire':return col?[]:[[2,0,2,14,k=='crop'?4+(m&7)*1.6:13,14]];
 }return FULL}
return{names,ID,N,kind,tex,tpal,axis,hasF,opaque,solid,trans,tint,atten,replace,gravity,EM,boxes,pats,PI,conn,wireC,DIRS,orient6,rot,FULL};
}
