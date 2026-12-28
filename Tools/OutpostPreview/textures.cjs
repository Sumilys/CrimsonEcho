// Only pack assets that are actually sampled during play.
const textures = ['RampartGround','Props','ClassSigils'].map(n=>'OutpostPreview/Art/'+n);
textures.push('Sprites/UI/EchoIcons/Echo_IconSheet',...['Warrior','Archer','Mage'].map(n=>'Sprites/UI/Portraits/'+n+'_Portrait'),
 'OutpostPreview/Art/BrokenGate','Sprites/UI/StagePreviews/Stage_01_02_BrokenGate');
const config=require('./config.cjs');
textures.push(...config.motion.map(s=>'OutpostPreview/Art/'+s.name));
textures.push(...['TwilightGlade','TwilightRelics','TwilightCanopy'].map(n=>'OutpostPreview/Art/'+n));
textures.push(...['EmberStreet','BellCourt','BellProps','BellSigils','TorchMotion','RegentMotion','ChiefAssault','RegentAssault'].map(s=>'OutpostPreview/Art/'+s));
textures.push('OutpostPreview/Art/RampartRelics','OutpostPreview/Art/RampartDress');
textures.push('Sprites/UI/Backgrounds/MainMenu_Background','OutpostPreview/Art/ValleyRoad');
textures.push('OutpostPreview/Art/WayfarerSigils');
textures.push('OutpostPreview/Art/WatchRelics');
module.exports=textures;
