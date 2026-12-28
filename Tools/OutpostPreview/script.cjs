// Generate the same JavaScript for the offline page and for headless encounter simulations.
const fs=require('node:fs'),path=require('node:path'),config=require('./config.cjs');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
module.exports='const courtCues='+read('toll-cues.json')+';\n'+read('data.js')+'const config='+JSON.stringify(config)+';\n'
  +['feedback','score','tactics','goblins','classes','counterplay','sparring','vfx','evasion','panels','brokenGate','forest','demonstration','motion','stride','scenery','twilight','rampart','resonance','gallery','chapter','ascension','echo-combat','armory','bosses','bossArt','duels','journey','journal','roadmap','collection','courtSound','courtWalk','rites','callings','traces','vocations','techniques','inscriptions','loadout','demo'].map(n=>read(n+'.js')).join('\n');
