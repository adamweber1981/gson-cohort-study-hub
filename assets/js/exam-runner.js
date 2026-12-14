"use strict";
const $=id=>document.getElementById(id),escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const params=new URLSearchParams(location.search);const bankId=params.get("bank");let engine=null,selection=null;
const root=$("exam-root"),meta=$("exam-meta"),actions=$("exam-actions"),alertBox=$("exam-alert");AnswerColors.apply();
function button(text,handler,disabled=false){const b=document.createElement("button");b.type="button";b.textContent=text;b.className=text.startsWith("Next")?"action-next":text.startsWith("Score")?"action-score":text.startsWith("Review")?"action-review":"action-submit";b.disabled=disabled;b.addEventListener("click",handler);actions.append(b);return b}
function resetUI(){root.replaceChildren();actions.replaceChildren();alertBox.textContent=""}
function sourceLink(q){
 const s=q.source,wrap=document.createElement("p");wrap.className="source";
 wrap.append("Source: "+s.name+(s.page?" · PDF page "+s.page:"")+" · ");
 function referenceAnchor(ref,label){const a=document.createElement("a");a.href=ref.path+(ref.page?"#page="+ref.page:"");a.textContent=label;a.addEventListener("click",e=>{e.preventDefault();openReference(a.href,ref.name)});return a}
 wrap.append(referenceAnchor(s,"View reference"));
 for(const page of [...new Set(s.pages||[])].filter(p=>p!==s.page)){wrap.append(" · ",referenceAnchor({...s,page},"Page "+page))}
 for(const extra of s.relatedSources||[]){wrap.append(" · ",referenceAnchor(extra,extra.name+(extra.page?" (page "+extra.page+")":"")))}
 if(s.githubUrl){wrap.append(" · ");const g=document.createElement("a");g.href=s.githubUrl;g.target="_blank";g.rel="noopener noreferrer";g.textContent="Source on GitHub ↗";wrap.append(g)}return wrap
}
const sourcePdfDocuments=new Map();
async function renderOriginalSourceImage(question,container){
 const spec=question.sourceImage;
 const status=document.createElement("p");status.className="muted";status.textContent="Loading original source image…";container.append(status);
 const fallback=document.createElement("a");fallback.href=spec.path+"#page="+spec.page;fallback.target="_blank";fallback.rel="noopener noreferrer";fallback.textContent="Open original PDF page";fallback.hidden=true;container.append(fallback);
 try{
  const pdfjs=await loadPdfLibrary();
  if(!sourcePdfDocuments.has(spec.path))sourcePdfDocuments.set(spec.path,pdfjs.getDocument({url:spec.path}).promise);
  const pdf=await sourcePdfDocuments.get(spec.path);
  const page=await pdf.getPage(spec.page);
  const bounds=spec.crop;
  const scale=2;
  const viewport=page.getViewport({scale});
  const canvas=document.createElement("canvas");
  canvas.width=Math.round((bounds[2]-bounds[0])*scale);
  canvas.height=Math.round((bounds[3]-bounds[1])*scale);
  canvas.style.display="block";canvas.style.maxWidth="100%";canvas.style.height="auto";canvas.style.margin="0 auto";if(spec.minWidth){container.style.overflowX="auto";container.tabIndex=0;canvas.style.minWidth=spec.minWidth+"px";canvas.style.maxWidth="none";canvas.style.width=spec.minWidth+"px";const hint=document.createElement("p");hint.className="muted";hint.textContent="Scroll horizontally if needed to read the original table.";container.append(hint)}
  const ctx=canvas.getContext("2d");
  await page.render({canvasContext:ctx,viewport,transform:[1,0,0,1,-bounds[0]*scale,-bounds[1]*scale]}).promise;
  if(!container.isConnected)return;
  status.remove();container.append(canvas);
 }catch(err){
  status.textContent="The original image could not be loaded. Open its source PDF page instead.";
  fallback.hidden=false;
  console.error("Original source image failed:",err);
 }
}
let activeCase=null;
function showQuestion(){resetUI();selection=null;const q=engine.current();const submitted=engine.phase==="submitted";const prior=engine.answer;meta.textContent=engine.bank.course+" · "+engine.bank.examNumber+" · "+(activeCase?.title||engine.bank.practiceName);root.append(Object.assign(document.createElement("p"),{className:"muted",textContent:"Question "+(engine.index+1)+" of "+engine.total}));if(q.exhibit)root.append(Object.assign(document.createElement("aside"),{className:"case-panel",textContent:q.exhibit.title+": "+q.exhibit.text}));if(q.caseText)root.append(Object.assign(document.createElement("aside"),{className:"case-panel",textContent:q.caseText}));root.append(Object.assign(document.createElement("h1"),{textContent:q.stem}));if(q.diagram&&window.HealthAssessmentDiagrams?.[q.diagram]){const figure=document.createElement("figure");figure.className="assessment-diagram";figure.innerHTML=window.HealthAssessmentDiagrams[q.diagram];figure.setAttribute("aria-label","Assessment illustration");root.append(figure)}
 if(q.sourceImage){const figure=document.createElement("figure");figure.className="original-source-image";figure.style.margin="1rem 0";figure.setAttribute("aria-label",q.sourceImage.alt||"Original image from "+q.source.name);root.append(figure);renderOriginalSourceImage(q,figure)}
 const field=document.createElement("fieldset");const legend=document.createElement("legend");legend.textContent=q.type==="ordering"?"Arrange in order":q.type==="select-n"?"Select exactly "+q.selectCount:q.type==="sata"?"Select all that apply":q.type==="matching"?"Match every item":q.type==="dosage"?"Enter the calculated dose":"Choose one answer";field.append(legend);
 if(["mcq","visual","sata","select-n","truefalse"].includes(q.type)){const choices=q.options;const multi=["sata","select-n"].includes(q.type);const status=document.createElement("p");if(q.type==="select-n"&&!submitted){status.setAttribute("role","status");status.textContent="0 of "+q.selectCount+" selected";field.append(status)}for(const option of choices){const label=document.createElement("label");label.className="answer-option";label.style.setProperty("--answer-index",String(choices.indexOf(option)%4));label.classList.add("answer-color-"+(choices.indexOf(option)%4));const input=document.createElement("input");input.type=multi?"checkbox":"radio";input.name="answer";input.value=option.id;input.disabled=submitted;input.checked=submitted?(multi?prior.response.includes(option.id):prior.response===option.id):false;input.addEventListener("change",()=>{selection=multi?[...field.querySelectorAll("input:checked")].map(x=>x.value):input.value;submitButton.disabled=Array.isArray(selection)?!selection.length:!selection;if(q.type==="select-n"){submitButton.disabled=selection.length!==q.selectCount;status.textContent=selection.length+" of "+q.selectCount+" selected";for(const choice of field.querySelectorAll("input"))choice.disabled=!choice.checked&&selection.length>=q.selectCount}});label.append(input,document.createTextNode(" "+option.text));field.append(label)}}
 else if(q.type==="ordering"){
  selection=submitted?[...prior.response]:q.options.map(option=>option.id);
  const list=document.createElement("ol");field.append(list);
  function renderOrder(focusId,directionToFocus){
   list.replaceChildren();
   selection.forEach((id,index)=>{
    const row=document.createElement("li"),text=q.options.find(option=>option.id===id).text;
    row.append(document.createTextNode(text+" "));
    if(!submitted)for(const direction of [-1,1]){
     const move=document.createElement("button");move.type="button";
     move.textContent=direction<0?"Move up":"Move down";
     move.setAttribute("aria-label",move.textContent+" "+text);
     move.disabled=index+direction<0||index+direction>=selection.length;
     move.addEventListener("click",()=>{
      [selection[index],selection[index+direction]]=[selection[index+direction],selection[index]];
      renderOrder(id,direction);
     });
     row.append(move);
     if(id===focusId&&direction===directionToFocus)queueMicrotask(()=>{if(move.disabled)row.querySelector("button:not([disabled])")?.focus();else move.focus()});
    }
    list.append(row);
   });
  }
  renderOrder();
 }
 else if(q.type==="matching"){selection={};for(const pair of q.pairs){const label=document.createElement("label");label.className="match-row";label.append(document.createTextNode(pair.prompt));const select=document.createElement("select");select.disabled=submitted;select.append(new Option("Select match",""));for(const option of q.targets)select.append(new Option(option.text,option.id));if(submitted)select.value=prior.response[pair.id];select.addEventListener("change",()=>{selection[pair.id]=select.value;submitButton.disabled=q.pairs.some(p=>!selection[p.id])});label.append(select);field.append(label)}}
 else if(q.type==="dosage"){const label=document.createElement("label");label.className="dosage-entry";const prompt=document.createElement("span");prompt.textContent=(q.instructions||"Enter a numeric answer")+" ("+(q.units||"units")+")";const input=document.createElement("input");input.setAttribute("aria-label","Calculated dose in "+(q.units||"units"));label.append(prompt);input.type="number";input.step="any";input.inputMode="decimal";input.disabled=submitted;if(submitted)input.value=prior.response;input.addEventListener("input",()=>{selection=input.value;submitButton.disabled=input.value.trim()===""});label.append(input);field.append(label)}
 root.append(field);root.append(reportLink(q,engine.index+1));let submitButton;
 if(!submitted){submitButton=button(q.type==="sata"?"Submit Answers":q.type==="matching"?"Submit Matches":"Submit Answer",()=>{engine.submit(selection);showQuestion()},q.type!=="ordering")}
 else if(activeCase&&activeCase.feedbackTiming!=="immediate"){if(engine.index===engine.total-1)button("Score Case Study",showResults);else button("Next Question",()=>{engine.next();showQuestion()});}
 else{const feedback=document.createElement("section");feedback.className="feedback "+(prior.correct?"feedback-correct":"feedback-incorrect");feedback.setAttribute("role","status");const verdict=document.createElement("h2");verdict.textContent=prior.correct?"Correct":"Incorrect";feedback.append(verdict);const correct=document.createElement("p");correct.textContent="Correct answer: "+formatAnswer(q,q.correct);feedback.append(correct,Object.assign(document.createElement("p"),{textContent:q.rationale}),rationalePanel(q),sourceLink(q));root.append(feedback);if(engine.index===engine.total-1)button("Score Exam",showResults);else button("Next Question",()=>{engine.next();showQuestion()})}
}
function rationalePanel(q){
 const panel=document.createElement("div");panel.className="option-rationales";
 if(!q.optionRationales)return panel;
 const items=q.type==="matching"?q.pairs.map(p=>({text:p.prompt,why:q.optionRationales[p.prompt]})):(q.options||[]).map(o=>({text:o.text,why:q.optionRationales[o.id]}));
 for(const item of items)if(item.why){const p=document.createElement("p"),label=document.createElement("strong");label.textContent=item.text+" — ";p.append(label,document.createTextNode(item.why));panel.append(p)}
 return panel;
}
function formatAnswer(q,key){if(q.type==="matching")return q.pairs.map(p=>p.prompt+" → "+(q.targets.find(t=>t.id===(key?.[p.id]||p.correct))?.text||(key?.[p.id]||p.correct))).join("; ");if(q.type==="dosage")return key+" "+(q.units||"");const ids=Array.isArray(key)?key:[key];return ids.map(id=>q.options?.find(o=>o.id===id)?.text||id).join("; ")}
function showIntro(){
 activeCase=null;
 resetUI();meta.textContent=engine.bank.course+" · "+engine.bank.examNumber+" · "+engine.bank.practiceName;
 root.innerHTML="<h1>Ready to practice?</h1><p>Answer each question and select Submit to see feedback. You can only move forward until the exam is scored.</p>";
 if(!engine.bank.blueprint){root.append(Object.assign(document.createElement("p"),{textContent:(engine.bank.previewCount||engine.bank.questions.length)+" questions per attempt."}));button("Start Exam",()=>{engine.begin();showQuestion()});return}
 if(engine.bank.notice)root.append(Object.assign(document.createElement("p"),{className:"muted",textContent:engine.bank.notice}));
 const bp=engine.bank.blueprint;
 const setup=document.createElement("div");setup.className="practice-setup";
 setup.innerHTML='<label for="practice-mode">Practice mode</label><select id="practice-mode"><option value="standard">'+escapeHTML(bp.standardLabel||('Full blueprint exam ('+bp.total+' questions)'))+'</option><option value="custom">Custom practice</option>'+(bankId==="fundamentals-exam-3-standard"?'<option value="amy63">Fundies Review — 63-question exam</option>':"")+'</select><div id="custom-settings" hidden><p>Choose one or more topics, then select the subtopics you want.</p><div id="practice-groups"></div><label for="practice-count">Number of questions</label><input id="practice-count" type="number" min="1" step="1" inputmode="numeric"><p id="practice-availability" role="status"></p><p class="muted">Custom practice draws randomly from the selected questions. It does not enforce the full exam’s topic or question-type quotas.</p></div>';root.append(setup);
 const mode=$("practice-mode"),count=$("practice-count"),status=$("practice-availability"),groups=$("practice-groups"),entries=[];
 const layout=bp.selectionGroups||Object.fromEntries(Object.keys(bp.topics).map(t=>[t,[t]]));
 for(const [groupName,topics] of Object.entries(layout)){
  const section=document.createElement("fieldset");section.className="practice-group";
  const label=document.createElement("label");label.className="practice-group-label";const toggle=document.createElement("input");toggle.type="checkbox";label.append(toggle,document.createTextNode(" "+groupName));section.append(label);
  const children=document.createElement("div");children.className="practice-subtopics";children.hidden=true;section.append(children);
  for(const topic of topics){
   let topicToggle=null,topicContainer=children;
   if(bankId==="pharmacology-exam-5-standard"){
    topicContainer=document.createElement("fieldset");const title=document.createElement("legend"),label=document.createElement("label");
    topicToggle=document.createElement("input");topicToggle.type="checkbox";topicToggle.checked=true;
    label.append(topicToggle,document.createTextNode(" "+topic));title.append(label);topicContainer.append(title);children.append(topicContainer);
    topicToggle.addEventListener("change",()=>{for(const input of topicContainer.querySelectorAll(".practice-choice input"))input.checked=topicToggle.checked;updateCount()});
   }
   const subs=Object.keys(bp.selectionSubtopics?.[topic]||bp.subtopics?.[topic]||{});const choices=subs.length?subs:[null];if(subs.length&&engine.bank.questions.some(q=>q.approved===true&&q.topic===topic&&q.subtopic==null))choices.push(null);
   for(const subtopic of choices){const choice=document.createElement("label");choice.className="practice-choice";const input=document.createElement("input");input.type="checkbox";input.checked=true;const name=subtopic===null?(subs.length?"Other questions in "+topic:topic):subtopic;choice.append(input,document.createTextNode(" "+name));topicContainer.append(choice);entries.push({toggle,input,topic,subtopic,whole:subs.length===0});input.addEventListener("change",()=>{if(topicToggle){const inputs=[...topicContainer.querySelectorAll(".practice-choice input")];topicToggle.checked=inputs.every(x=>x.checked);topicToggle.indeterminate=inputs.some(x=>x.checked)&&!topicToggle.checked}updateCount()})}
  }
  toggle.addEventListener("change",()=>{children.hidden=!toggle.checked;updateCount()});groups.append(section)
 }
 function selections(){const selected=new Map();for(const e of entries){if(!e.toggle.checked||!e.input.checked)continue;if(e.whole)selected.set(e.topic,null);else if(selected.get(e.topic)!==null){if(!selected.has(e.topic))selected.set(e.topic,[]);selected.get(e.topic).push(e.subtopic)}}return [...selected].map(([topic,subtopics])=>({topic,subtopics}))}
 function updateCount(){const n=ExamCore.customPool(engine.bank,selections()).length;count.max=n;count.value=n?Math.min(Number(count.value)||20,n):"";status.textContent=n?n+" questions available. Choose 1–"+n+".":"Select topics and subtopics with available questions.";start.disabled=mode.value==="custom"&&!n}
 if(["pathophysiology-exam-4-standard","pharmacology-exam-4-standard","pathophysiology-exam-5-standard","pharmacology-exam-5-standard","health-assessment-exam-4-standard"].includes(bankId))for(let i=1;i<=3;i++)mode.append(new Option("Case Study "+i,"case-"+i));
 mode.addEventListener("change",()=>{$("custom-settings").hidden=mode.value!=="custom";updateCount()});
 const start=button("Start Exam",async()=>{try{if(mode.value==="amy63"){location.href="exam.html?bank=fundamentals-exam-3-amy-review-63&v=amy63-20261111";return}if(/^case-[1-3]$/.test(mode.value)){
 const id=mode.value;
 start.disabled=true;
 try{
  const response=await fetch((bankId==="health-assessment-exam-4-standard"?"assets/question-banks/health-assessment-exam-4-cases.json?v=ha4-20261214":bankId==="pharmacology-exam-5-standard"?"assets/question-banks/pharmacology-exam-5-cases.json?v=pharm5-20261211":bankId==="pathophysiology-exam-5-standard"?"assets/question-banks/pathophysiology-exam-5-cases.json?v=exam5":"assets/question-banks/"+(bankId==="pharmacology-exam-4-standard"?"pharmacology":"pathophysiology")+"-exam-4-cases.json?v=pharm4-dev"),{cache:"no-store"});
  if(!response.ok)throw Error("Case studies unavailable");
  const cases=await response.json(),study=cases.find(item=>item.id===id);
  if(!study)throw Error("Case study unavailable");
  engine.begin({caseStudy:study});
  activeCase=study;
 }finally{start.disabled=false}
 }else if(mode.value==="standard")engine.begin();else{const value=count.valueAsNumber;if(!count.checkValidity()||!Number.isInteger(value))throw Error("Choose a whole number within the available range.");engine.begin({selections:selections(),count:value})}showQuestion()}catch(err){alertBox.textContent=err.message}});updateCount();
}
function showResults(){const result=engine.score();resetUI();root.innerHTML="<h1>Exam results</h1><p class='score'>"+result.percent+"%</p><p>"+result.correct+" correct · "+result.incorrect+" incorrect · "+result.total+" questions</p>";button("Review Entire Exam",showReview)}
function showReview(){const items=engine.review();resetUI();root.append(Object.assign(document.createElement("h1"),{textContent:"Read-only exam review"}));items.forEach(({question:q,answer:a},i)=>{const section=document.createElement("section");section.className="review-item";if(q.caseText)section.append(Object.assign(document.createElement("p"),{className:"case-panel",textContent:q.caseText}));section.append(Object.assign(document.createElement("h2"),{textContent:(i+1)+". "+q.stem}),Object.assign(document.createElement("p"),{textContent:"Your answer: "+formatAnswer(q,a.response)}),Object.assign(document.createElement("p"),{textContent:"Correct answer: "+formatAnswer(q,q.correct)}),Object.assign(document.createElement("p"),{textContent:a.correct?"Correct":"Incorrect"}),Object.assign(document.createElement("p"),{textContent:q.rationale}),rationalePanel(q),sourceLink(q),reportLink(q,i+1));if(q.exhibit)section.prepend(Object.assign(document.createElement("aside"),{className:"case-panel",textContent:q.exhibit.title+": "+q.exhibit.text}));if(q.sourceImage){const figure=document.createElement("figure");figure.setAttribute("aria-label",q.sourceImage.alt||"Original source image");section.append(figure);renderOriginalSourceImage(q,figure)}root.append(section)})}

// A Google Form destination must be configured by the owner before submissions are enabled.
// The student can still prepare and copy a report without losing the exam attempt.
const REPORT_FORM_URL="https://docs.google.com/forms/d/e/1FAIpQLScP6UDpwn6ExIfPvgenZqRz4DSBVPHcFmusnU4MC1BPI7W8MQ/viewform"; // Paste the published Google Form URL (https://docs.google.com/forms/d/e/.../viewform).
const reportReasons=["Incorrect answer or rationale","Confusing or unclear wording","Missing or incorrect information","Technical issue","Other"];
function reportLink(q,number){const b=document.createElement("button");b.type="button";b.className="report-link";b.textContent="⚑ Report a problem with this question";b.addEventListener("click",()=>openReport(q,number));return b}
function openReport(q,number){
 const dialog=$("report-dialog");const form=$("report-form");form.reset();form.hidden=false;
 $("report-context").textContent=engine.bank.course+" · "+engine.bank.examNumber+" · "+engine.bank.practiceName+" · Question "+number+" · ID "+q.id;
 $("report-status").textContent="";$("report-fallback").hidden=true;$("report-frame").hidden=true;$("report-frame").removeAttribute("src");$("report-preview").hidden=true;$("copy-report").hidden=true;dialog.showModal();$("report-reason").focus();
 form.onsubmit=e=>{e.preventDefault();
 const url=new URL(REPORT_FORM_URL);
 const fields={
 "entry.431985147":engine.bank.course,
 "entry.306826281":engine.bank.examNumber+" · "+engine.bank.practiceName,
 "entry.1968295452":q.id,
 "entry.482083630":q.stem,
 "entry.973603052":$("report-reason").value,
 "entry.1667769534":$("report-details").value.trim()
 };
 Object.entries(fields).forEach(([key,value])=>url.searchParams.set(key,value));
 url.searchParams.set("usp","pp_url");
 const report=["Course: "+engine.bank.course,"Exam / Practice Version: "+fields["entry.306826281"],"Question ID: "+q.id,"Question Text: "+q.stem,"Type of Issue: "+fields["entry.973603052"],"Describe the Problem: "+(fields["entry.1667769534"]||"(none)")].join("\\n");
 $("report-preview").value=report;$("report-preview").hidden=true;$("copy-report").hidden=true;
 const frame=$("report-frame");url.searchParams.set("embedded","true");frame.src=url.toString();frame.hidden=false;form.hidden=true;
 $("report-status").textContent="Complete the report in the embedded Google Form and press Submit there. If the form does not load, use the backup link below.";const fallback=$("report-fallback");fallback.href=url.toString();fallback.hidden=false;
 };
}
$("close-report").addEventListener("click",()=>$("report-dialog").close());$("report-dialog").addEventListener("close",()=>{$("report-frame").removeAttribute("src")});
let referencePdfUrl="",referencePage=1,referenceDocument=null,referenceRenderToken=0,referenceOpenToken=0;
let pdfLibraryPromise=null;
const pdfJsBase="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
function loadPdfLibrary(){
 if(!pdfLibraryPromise)pdfLibraryPromise=import(pdfJsBase+"pdf.mjs").then(lib=>{lib.GlobalWorkerOptions.workerSrc=pdfJsBase+"pdf.worker.mjs";return lib});
 return pdfLibraryPromise;
}
async function setReferencePage(page){
 const token=++referenceRenderToken;
 const status=$("reference-status"),canvas=$("reference-canvas"),frame=$("reference-frame");
 referencePage=Math.max(1,Math.floor(Number(page)||1));
 if(referenceDocument)referencePage=Math.min(referencePage,referenceDocument.numPages);
 $("reference-page").value=String(referencePage);
 $("reference-previous").disabled=referencePage<=1;
 $("reference-next").disabled=referenceDocument?referencePage>=referenceDocument.numPages:false;
 const count=$("reference-page-count");count.textContent=referenceDocument?"/ "+referenceDocument.numPages:"";
 $("reference-open-direct").href=referencePdfUrl+"#page="+referencePage;
 if(!referenceDocument)return;
 try{
  status.textContent="Rendering page "+referencePage+"…";
  const pageObject=await referenceDocument.getPage(referencePage);
  if(token!==referenceRenderToken)return;
  const viewportBase=pageObject.getViewport({scale:1});
  const available=Math.max(240,Math.min(1000,$("reference-canvas-wrap").clientWidth-16));
  const scale=Math.min(2.5,available/viewportBase.width);
  const viewport=pageObject.getViewport({scale});
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const offscreen=document.createElement("canvas");
  offscreen.width=Math.ceil(viewport.width*ratio);offscreen.height=Math.ceil(viewport.height*ratio);
  const context=offscreen.getContext("2d");
  await pageObject.render({canvasContext:context,viewport,transform:ratio===1?undefined:[ratio,0,0,ratio,0,0]}).promise;
  if(token!==referenceRenderToken)return;
  canvas.width=offscreen.width;canvas.height=offscreen.height;
  canvas.getContext("2d").drawImage(offscreen,0,0);
  canvas.hidden=false;frame.hidden=true;status.textContent="";
  $("reference-canvas-wrap").scrollTop=0;
 }catch(err){
  if(token!==referenceRenderToken)return;
  status.textContent="Unable to render this page. Try Open PDF instead. "+err.message;
 }
}
async function openReference(url,title,parts=null){
 if(/\.(pptx?|docx?)(?:[?#]|$)/i.test(new URL(url,location.href).pathname)){window.open(url,"_blank","noopener,noreferrer");return}
 const dialog=$("reference-dialog"),frame=$("reference-frame"),textPanel=$("reference-text"),status=$("reference-status");
 const openToken=++referenceOpenToken;
 $("reference-heading").textContent=title||"Exam reference";
 ++referenceRenderToken;referenceDocument=null;referencePdfUrl="";referencePage=1;
 frame.hidden=true;frame.removeAttribute("src");textPanel.hidden=true;textPanel.textContent="";
 $("reference-canvas").hidden=true;$("reference-canvas-wrap").hidden=true;
 const nav=$("reference-navigation");nav.hidden=true;
 status.textContent="Loading reference…";dialog.showModal();
 try{
  let parsed=new URL(url,location.href);
  if(parts){const chunks=await Promise.all(parts.map(async part=>{const response=await fetch(part);if(!response.ok)throw Error("Reference part unavailable");return response.blob()}));referencePdfUrl=URL.createObjectURL(new Blob(chunks,{type:"application/pdf"}));parsed=new URL(referencePdfUrl);}
  if(parsed.origin!==location.origin)throw Error("This reference is hosted externally and cannot be displayed here.");
  const path=parsed.pathname.toLowerCase();
  if(path.endsWith(".md")||path.endsWith(".txt")){
   const response=await fetch(parsed.href,{cache:"no-store"});
   if(!response.ok)throw Error("Reference unavailable (HTTP "+response.status+").");
   textPanel.textContent=await response.text();textPanel.hidden=false;status.textContent="";
  }else if(path.endsWith(".pdf")||parts){
   referencePdfUrl=parts?parsed.href:parsed.origin+parsed.pathname+parsed.search;
   referencePage=Math.max(1,parseInt(parsed.hash.match(/page=(\d+)/)?.[1]||"1",10));
   $("reference-page").value=String(referencePage);$("reference-page").disabled=true;$("reference-previous").disabled=true;$("reference-next").disabled=true;
   nav.hidden=false;
   $("reference-open-direct").href=referencePdfUrl+"#page="+referencePage;
   const pdfjs=await loadPdfLibrary();
   if(openToken!==referenceOpenToken||!dialog.open)return;
   const loadedDocument=await pdfjs.getDocument({url:referencePdfUrl}).promise;
   if(openToken!==referenceOpenToken||!dialog.open){loadedDocument.destroy();return}
   referenceDocument=loadedDocument;
   $("reference-page").disabled=false;$("reference-page").max=String(loadedDocument.numPages);
   $("reference-canvas-wrap").hidden=false;
   await setReferencePage(referencePage);
  }else{
   const response=await fetch(parsed.href,{cache:"no-store"});
   if(!response.ok)throw Error("Reference unavailable (HTTP "+response.status+").");
   const type=response.headers.get("content-type")||"";
   if(type.includes("text/")){textPanel.textContent=await response.text();textPanel.hidden=false;status.textContent=""}
   else{frame.src=parsed.href;frame.hidden=false;status.textContent="If the document does not display, use your browser to open the document."}
  }
 }catch(err){if(openToken===referenceOpenToken&&dialog.open)status.textContent="Unable to render reference here. Use Open PDF to view it directly. "+err.message}
}
$("reference-previous").addEventListener("click",()=>setReferencePage(referencePage-1));
$("reference-next").addEventListener("click",()=>setReferencePage(referencePage+1));
$("reference-page").addEventListener("change",e=>setReferencePage(e.target.value));
$("close-reference").addEventListener("click",()=>$("reference-dialog").close());$("reference-dialog").addEventListener("close",()=>{++referenceOpenToken;++referenceRenderToken;$("reference-frame").removeAttribute("src");const oldDocument=referenceDocument;referenceDocument=null;if(referencePdfUrl.startsWith("blob:"))URL.revokeObjectURL(referencePdfUrl);referencePdfUrl="";if(oldDocument)oldDocument.destroy().catch(()=>{});$("reference-canvas").hidden=true;});
$("copy-report").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("report-preview").value);$("report-status").textContent="Report copied. Paste it into the Google Form when available."}catch(_){$("report-preview").focus();$("report-preview").select();$("report-status").textContent="Select and copy the highlighted report text."}});

function confirmLeave(){return !engine||!["active","submitted"].includes(engine.phase)||confirm("Leave this exam? Your current attempt will be lost.")}
$("reset-exam").addEventListener("click",()=>{if(engine&&confirm("Return to practice setup? All answers will be cleared.")){engine=ExamCore.create(engine.bank);showIntro()}});
$("return-hub").addEventListener("click",e=>{if(!confirmLeave())e.preventDefault()});
$("references").addEventListener("click",async()=>{if(!engine)return;const sources=[...new Map([...engine.bank.questions.map(q=>q.source),...(engine.bank.references||[])].map(s=>[s.path,s])).values()];const dialog=$("references-dialog"),list=$("references-list");list.replaceChildren();if(engine.bank.referenceIndex){const index=document.createElement("a");index.href=engine.bank.referenceIndex;index.target="_blank";index.rel="noopener noreferrer";index.textContent="All exam sources on GitHub ↗";list.append(index)}
 if(bankId==="pathophysiology-exam-3-standard")try{const response=await fetch("assets/question-banks/pathophysiology-exam-3-references.json?v=multi-topic-20261027",{cache:"no-store"});if(!response.ok)throw Error("Reference list unavailable");const manifest=await response.json();for(const name of manifest.files){const path="References/Pathophysiology/Exams/Exam%203/"+encodeURIComponent(name);sources.push({name,path,parts:manifest.parts?.[name]?.map(part=>"References/Pathophysiology/Exams/Exam%203/parts/"+encodeURIComponent(part))})}}catch(err){const notice=document.createElement("p");notice.textContent="Some reference materials could not be loaded.";list.append(notice)}
 for(const s of [...new Map(sources.map(source=>[source.path,source])).values()]){if(s.parts&&/\.(pptx|docx|xlsx)$/i.test(s.path)){const b=document.createElement("button");b.type="button";b.textContent=s.name+" · Download";b.addEventListener("click",async()=>{b.disabled=true;try{const chunks=await Promise.all(s.parts.map(async part=>{const r=await fetch(part);if(!r.ok)throw Error("Reference part unavailable");return r.blob()}));const file=new Blob(chunks);if(s.size&&file.size!==s.size)throw Error("Reference size mismatch");if(s.sha256){const digest=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,"0")).join("");if(hash!==s.sha256)throw Error("Reference integrity check failed")}const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.download=s.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){b.textContent="Could not download "+s.name+". Try again."}finally{b.disabled=false}});list.append(b)}else if(/\.(docx|pptx|xlsx)$/i.test(s.path)){const a=document.createElement("a");a.href=s.path;a.target="_blank";a.rel="noopener noreferrer";a.textContent=s.name+" · Open or download";list.append(a)}else{const b=document.createElement("button");b.type="button";b.textContent=s.name+" · View reference";b.addEventListener("click",()=>{dialog.close();openReference(new URL(s.path,location.href).href,s.name,s.parts)});list.append(b)}if(s.githubUrl){const g=document.createElement("a");g.href=s.githubUrl;g.target="_blank";g.rel="noopener noreferrer";g.textContent=s.name+" · View source on GitHub ↗";list.append(g)}}dialog.showModal()});
$("close-references").addEventListener("click",()=>$("references-dialog").close());
window.addEventListener("beforeunload",e=>{if(engine&&["active","submitted"].includes(engine.phase)){e.preventDefault();e.returnValue=""}});
(async()=>{try{if(!bankId||!/^[a-z0-9-]+$/.test(bankId))throw Error("No valid question bank selected");const response=await fetch("assets/question-banks/"+bankId+".json"+(bankId==="pharmacology-exam-3-standard"?"?v=pharm3-distractors-v2-20261029":""),{cache:"no-store"});if(!response.ok)throw Error("Question bank unavailable");const bank=await response.json();
if(bankId==="pharmacology-exam-3-standard"){
 const response=await fetch("assets/question-banks/blueprints/pharmacology-exam-3-standard.json?v=pharm3-distractors-v2-20261029",{cache:"no-store"});
 if(!response.ok)throw Error("Pharmacology Exam 3 practice plan unavailable");
 bank.blueprint=await response.json();delete bank.previewCount;
}
if(bankId==="pathophysiology-exam-3-standard"){
 const blueprintResponse=await fetch("assets/question-banks/blueprints/pathophysiology-exam-3-standard.json?v=multi-topic-20261027",{cache:"no-store"});
 if(!blueprintResponse.ok)throw Error("Pathophysiology Exam 3 blueprint unavailable");
 bank.blueprint=await blueprintResponse.json();
 delete bank.previewCount;
}

if(bankId==="health-assessment-exam-3-standard"){
 const responseBlueprint=await fetch("assets/question-banks/blueprints/health-assessment-exam-3-standard.json?v=ha3-390-v2-20261108",{cache:"no-store"});
 if(!responseBlueprint.ok)throw Error("Health Assessment Exam 3 blueprint unavailable");
 bank.blueprint=await responseBlueprint.json();
 delete bank.previewCount;
}

if(bankId==="health-assessment-exam-2-standard"){
 const responseBlueprint=await fetch("assets/question-banks/blueprints/health-assessment-exam-2-standard.json");
 if(!responseBlueprint.ok)throw Error("Health Assessment blueprint unavailable");
 bank.blueprint=await responseBlueprint.json();
 delete bank.previewCount;
}

if(bankId==="fundamentals-exam-2-qa-standard"){
 const sourceBase="References/Fundamentals/Exams/Exam%202/";
 for(const q of bank.questions){
  const sourceName=q.source?.name==="Fundies course materials"?"fundies med math.pdf":q.source?.name;
  if(sourceName)q.source.path=sourceBase+encodeURIComponent(sourceName);
  q.approved=!["fund-e2-rebuilt-1-q001","fund-e2-rebuilt-1-q003"].includes(q.id);
 }
 if(bankId==="fundamentals-exam-2-qa-standard"){
  const [bpResponse,tfResponse,tagResponse]=await Promise.all([fetch("assets/question-banks/blueprints/fundamentals-exam-2-standard.json"),fetch("assets/question-banks/fundamentals-exam-2-supplement.json"),fetch("assets/question-banks/blueprints/fundamentals-exam-2-subtopic-assignments.json")]);
  if(!bpResponse.ok||!tfResponse.ok||!tagResponse.ok)throw Error("Fundamentals blueprint metadata unavailable");
  bank.blueprint=await bpResponse.json();
  const supplement=await tfResponse.json();
  const tagMap=(await tagResponse.json()).assignments;
  for(const item of supplement.questions)bank.questions.push({id:item.id,topic:item.topic,type:"truefalse",stem:"True or false: "+item.statement,options:[{id:"true",text:"True"},{id:"false",text:"False"}],correct:String(item.correct),rationale:item.rationale,source:{name:item.source,path:sourceBase+encodeURIComponent(item.source),page:item.page},approved:true});
  for(const q of bank.questions){q.subtopic=tagMap[q.id]||null;}
  bank.practiceName="Standard Exam Engine";
  bank.notice="Exact topic and subtopic quotas and question-type ranges enforced. COPD case-study slots use six COPD-themed questions.";
  delete bank.previewCount;
 }
}
engine=ExamCore.create(bank);showIntro()}catch(err){root.textContent="This exam is not ready: "+err.message}})();
