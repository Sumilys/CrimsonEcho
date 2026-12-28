// All numbers here describe the rank the player actually owns. In particular,
// an unopened upgrade is never enumerated as a second entry in the demo book.
function inscription(e){
 const high=e.grade===2,n=Math.round((e.amount||0)*100);
 const passive=(how,what,tip)=>[how,what,tip];
 switch(e.id){
  case 'ember':return passive('横斩命中后点燃敌人',high?'每秒造成 20% 攻击力的伤害，持续 4 秒，最多 3 层':'每秒造成 15% 攻击力的伤害，持续 3 秒，最多 2 层','灼烧独立计时，不触发吸血。');
  case 'blade':return passive('横斩附带一道剑气','剑气飞行 4 米，对前两个敌人各造成 50% 攻击力的伤害','已被这次横斩击中的敌人不会再吃到剑气。');
  case 'blood':return passive('生命越少，攻击力越高',high?'半血时攻击力 +22.5%，只剩一成生命时 +72.9%':'半血时攻击力 +12.5%，只剩一成生命时 +40.5%','按已损失生命比例的平方计算，最高 +'+(high?90:50)+'%。');
  case 'will':return passive('受击前生命不高于 20%','本次受到的伤害减少 30%，与其他减伤分别计算','若这一击才把生命打到 20% 以下，要从下一击开始生效。');
  case 'pact':return passive('生命不高于 20% 时命中横斩','吸血增加 20 个百分点，按实际造成的伤害恢复生命','同一刀共用回复上限。剑气和灼烧不吸血。');
  case 'hunt':return passive('击杀敌人后','移动速度提高 15%，持续 3 秒','再次击杀会刷新时间，速度不会叠加。');
  case 'string':return passive('每射出一支主箭',high?'攻速 +5%，最多 6 层，停射 3 秒后清空':'攻速 +3%，最多 5 层，停射 2 秒后清空','射空也能叠层。双生箭矢的副箭不计入。');
  case 'twin':return passive('主箭命中且目标仍存活','0.12 秒后追射一支副箭，造成 45% 攻击力的伤害','副箭不会暴击或叠印，可被其他敌人和掩体挡住。');
  case 'distance':return passive('主箭命中 2 米以外的敌人','距离越远伤害越高，7 米及以上达到最高 +'+(high?40:25)+'%','从射出位置算起。近距离不会降低基础伤害。');
  case 'quarry':return passive('主箭命中同一名敌人',high?'每层印记让该敌人多受 4% 伤害，最多 5 层，持续 6 秒':'每层印记让该敌人多受 3% 伤害，最多 4 层，持续 5 秒','从下一次伤害开始受益。主箭转攻其他敌人会清空旧印记。');
  case 'wisp':return passive('主箭飞至敌人 1.5 米内','朝前方敌人修正一次方向，最多转向 35°，优先追踪已标记的猎物','不能绕过掩体或向后转弯，不增加射程。');
  case 'walker':return passive('移动中射出主箭','每箭移动速度 +3%，最多 5 层，停射 2 秒后清空','站定射击不会刷新层数，闪避距离不变。');
  case 'curse':return passive('奥术弹命中后给敌人挂印',high?'持续 5 秒，最多 4 个目标。首击减伤 35%，其余减伤 15%':'持续 3 秒，最多 2 个目标。首击减伤 25%，其余减伤 8%','首击指该敌人首次直接打中你。每名敌人每 6 秒一次，闪避不消耗。');
  case 'rot':return ['主动　·　30 MP　·　冷却 11 秒','削减区域内敌人 20% 防御，持续 6 秒','立即造成一次 60% 攻击力的伤害，随后每秒一次，共 6 次。'];
  case 'slow':return ['主动　·　25 MP　·　冷却 14 秒','区域内敌人移速降低 25%，攻速降低 15%，持续 5 秒','只限制行动，不造成伤害，不能用魔力透支强化。'];
  case 'overdraft':return ['按住 Shift 施放攻击法术','魔力足够时多用 15 MP，伤害提高 25%。缺魔时最多用生命补 25 MP','每补 1 MP 消耗 0.4% 生命上限，至少留下 15% 生命，暂停回魔 3 秒。'];
  case 'fireball':return ['主动　·　20 MP　·　冷却 7 秒','向准心射出火球，撞敌或撞墙时爆炸，对周围 1.6 米造成 220% 伤害','最多飞行 7 米。爆炸还会点燃敌人，每秒 20% 攻击力，持续 3 秒。'];
  case 'frost':return ['主动　·　25 MP　·　冷却 12 秒','对自身周围 3 米造成 120% 伤害，冻结敌人 1.5 秒','精英冻结 0.75 秒。首领受到伤害和寒意标记，但不会被冻结。'];
  case 'accord':return passive('3 秒内交替用冰火命中同一目标','触发热裂，对周围 1.65 米再造成 80% 伤害，并解除冰冻','需同时装备火球术和寒霜新星。冷却 8 秒，元素使为 6.8 秒。');
  case 'edge':return passive('攻击力 +'+n+'%','提高普攻和伤害法术的威力','按攻击力结算的持续伤害也会提高。');
  case 'wind':return passive('攻速 +'+n+'%','缩短普攻的出手和收招时间','不会缩短主动技能的冷却时间。');
  case 'eye':return passive('暴击率 +'+n+' 个百分点','提高可暴击攻击的暴击概率，最高 75%','例如原有 10% 暴击率，装备后为 '+(10+n)+'%。');
  case 'heart':return passive('生命上限 +'+n+'%','装备时同时补足新增的生命值','进入下一关时按新的上限回满生命。');
  case 'sand':return passive('主动冷却 −'+n+'%','缩短主动技能的冷却时间，保留已有冷却进度','例如原本冷却 10 秒，装备后只需 '+(10-n/10).toFixed(1)+' 秒。闪避冷却不变。');
  case 'mana':return passive('回魔速度 +'+n+'%','提高每秒自然恢复的魔力','不会增加魔力上限。透支后的停回魔时间不变。');
  case 'steel':return passive('防御力 +'+n+'%','提高防御力，降低受到的攻击伤害','提高的是防御属性，实际减伤取决于原本的防御力。');
  case 'ward':return passive('减伤 +'+n+' 个百分点','受到攻击时直接减少伤害，常驻减伤最多 25%','不会减少狂战士的持续失血或魔力透支的生命消耗。');
  case 'boots':return passive('闪避冷却 −'+n+'%','缩短两次闪避之间的等待时间','不会改变一次闪避的距离或无敌时间。');
  case 'reach':return passive('攻击范围 +'+n+'%','延长横斩距离、主箭或奥术弹的射程','不增加法术爆炸半径、横斩角度或剑气距离。');
  default:return [...cardText(e),cardFootnote(e)]
 }
}
function echoDetail(e,cp){
 const [when,what,tip]=inscription(e),path=pathFor(e),worn=cp.slots.includes(e);
 const where=cp.slots.findIndex(item=>item?.id===e.id);
 const status=worn?'已装备在第 '+(where+1)+' 格':where>=0?'将替换第 '+(where+1)+' 格的同系残响':'待装备';
 const type=isSorcery(e)?'主动法术':'被动';
 const note=path?path.title+'　契合 +'+bond(e,path):e.role>=0||e.role===-2?'职业专属':'通用';
 label(81,533,e.name,18,ivory,'left','title');
 label(767,533,type+'　·　'+note+'　·　'+status,14,identities[job].accent,'right');
 label(81,561,when+'　　'+what,15,'#f6dfb9','left');
 label(81,586,tip,14,muted,'left')
}
function previewTechnique(r,cp,bound){
 const path=pathID(r),art=routeArt(path),col=identities[job].accent;
 const spells=r.id==='elements'?['火球术','寒霜新星']:['腐朽诅咒','迟暮之咒'];
 const heading=art?'右键　'+art.name+'　　 冷却 '+art.cd+' 秒':'法术搭配　·　'+spells.join(' ＋ ');
 const lines=art?art.lines:['法术按装备顺序分配给 Q 和右键','只带一种时，右键仍为奥术爆发'];
 const side=art&&cp.slots.find(e=>e?.id==='sand');
 label(1017,365,side?heading.replace(art.cd+' 秒',(art.cd*(1-side.amount)).toFixed(1)+' 秒'):heading,16,col,'center','title');
 lines.forEach((s,i)=>label(1017,391+i*21,s,14,i?muted:ivory))
}
