const fs=require('fs'),vm=require('vm'),assert=require('assert');const R=__dirname+'/../';global.window=global;vm.runInThisContext(fs.readFileSync(R+'assets/js/exam-blueprint.js','utf8'));vm.runInThisContext(fs.readFileSync(R+'assets/js/exam-core.js','utf8'));
const bank=JSON.parse(fs.readFileSync(R+'assets/question-banks/pharmacology-exam-5-standard.json'));const cases=JSON.parse(fs.readFileSync(R+'assets/question-banks/pharmacology-exam-5-cases.json'));
assert(ExamCore.validate(bank));const signatures=new Set();let typeRanges={};
for(let i=0;i<100;i++){
 const e=ExamCore.create(bank);e.begin();assert.equal(e.total,50);assert.equal(new Set(e.questions.map(q=>q.id)).size,50);let cats={};
 for(const q of e.questions)cats[q.exhibit?'provider-order':q.type]=(cats[q.exhibit?'provider-order':q.type]||0)+1;
 for(const [t,r]of Object.entries(bank.blueprint.types)){assert((cats[t]||0)>=r.min);assert((cats[t]||0)<=r.max);typeRanges[t]??=[50,0];typeRanges[t][0]=Math.min(typeRanges[t][0],cats[t]||0);typeRanges[t][1]=Math.max(typeRanges[t][1],cats[t]||0)}
 for(const[t,n]of Object.entries(bank.blueprint.topics))assert.equal(e.questions.filter(q=>q.topic===t).length,n);
 signatures.add(e.questions.map(q=>q.id).join(','));
}
assert.equal(signatures.size,100);
let options=0;const stems=new Set(),ids=new Set();for(const q of [...bank.questions,...cases.flatMap(c=>c.questions)]){
 assert(!ids.has(q.id));ids.add(q.id);assert(!stems.has(q.stem),q.stem);stems.add(q.stem);
 assert(q.source.page>0);assert(q.approved);assert(q.optionRationales);let correct=q.correct;
 if(q.type==='matching'){
  assert.equal(q.pairs.length,new Set(q.pairs.map(p=>p.id)).size);assert(q.pairs.every(p=>q.targets.some(t=>t.id===p.correct)));correct=Object.fromEntries(q.pairs.map(p=>[p.id,p.correct]));assert(ExamCore.grade(q,correct));assert(!ExamCore.grade(q,{}));assert(q.pairs.every(p=>q.optionRationales[p.prompt]));
 }else{
  assert.equal(q.options.length,new Set(q.options.map(o=>o.id)).size);assert(q.options.every(o=>q.optionRationales[o.id]));const keys=Array.isArray(q.correct)?q.correct:[q.correct];assert(keys.every(k=>q.options.some(o=>o.id===k)));
  if(q.type==='mcq')assert.equal(q.options.length,4);
  if(q.type==='sata'||q.type==='select-n'){assert(keys.length>1);assert(keys.length<q.options.length);assert(!ExamCore.grade(q,[]));if(q.type==='select-n')assert.equal(q.selectCount,keys.length)}
  assert(ExamCore.grade(q,correct));const bad=q.type==='ordering'?[...correct].reverse():Array.isArray(correct)?q.options.filter(o=>!correct.includes(o.id)).map(o=>o.id):q.options.find(o=>o.id!==correct).id;assert(!ExamCore.grade(q,bad));
  if(q.type==='ordering')assert.notDeepEqual(q.options.map(o=>o.id),q.correct);
  options+=q.options.length;
 }
}
const selections=Object.keys(bank.blueprint.topics).map(topic=>({topic,subtopics:null}));assert.equal(ExamCore.customPool(bank,selections).length,272);
for(const count of [1,272]){const e=ExamCore.create(bank);e.begin({selections,count});assert.equal(e.total,count);for(let i=0;i<count;i++){const q=e.current();e.submit(q.type==='matching'?Object.fromEntries(q.pairs.map(p=>[p.id,p.correct])):q.correct);if(i<count-1)e.next()}assert.equal(e.score().percent,100);assert.equal(e.review().length,count)}
for(const count of [0,-1,1.5,273])assert.throws(()=>ExamCore.create(bank).begin({selections,count}));
for(const [topic,subs]of Object.entries(bank.blueprint.selectionSubtopics))for(const[subtopic,n]of Object.entries(subs)){assert.equal(ExamCore.customPool(bank,[{topic,subtopics:[subtopic]}]).length,n)}
for(const c of cases)for(let k=0;k<10;k++){
 const e=ExamCore.create(bank);e.begin({caseStudy:c});assert.equal(e.total,5);assert.deepEqual(e.questions.map(q=>q.stage),[1,2,3,4,5]);for(let i=0;i<5;i++){const q=e.current();e.submit(q.correct);if(i<4)e.next()}assert.equal(e.score().total,5);assert.equal(e.review().length,5);
}
// Every format must accept a correct submission and reject/score an incorrect answer.
for(const q of bank.questions){const e=ExamCore.create({...bank,blueprint:undefined,questions:[q]});e.begin();const key=q.type==='matching'?Object.fromEntries(q.pairs.map(p=>[p.id,p.correct])):q.correct;assert(e.submit(key));assert.equal(e.score().percent,100);if(q.type==='select-n'){const f=ExamCore.create({...bank,blueprint:undefined,questions:[q]});f.begin();assert.throws(()=>f.submit(q.correct.slice(1)))}}
console.log(JSON.stringify({validatedQuestions:ids.size,standardDraws:100,distinctDraws:signatures.size,standardFormatRanges:typeRanges,customRange:'1–272',caseRuns:30,answerOptionRationales:options},null,2));
