import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('About is a continuous standalone page with selected roles and a Full Experience modal',()=>{
 const html=readFileSync(new URL('../about/index.html',import.meta.url),'utf8');
 const order=['id="top"','id="about"','id="practice"','id="experience"','id="speaking"','id="contact"','<footer class="site-footer">'];
 for(let i=1;i<order.length;i++)assert.ok(html.indexOf(order[i-1])>=0&&html.indexOf(order[i-1])<html.indexOf(order[i]),order[i]);
 assert.doesNotMatch(html,/id="about-modal"|role="tablist"|role="tabpanel"|<details|data-open-about/);
 const experience=html.match(/<section class="section" id="experience"[^>]*>([\s\S]*?)<\/section>/)[1];
 assert.equal((experience.match(/<article>/g)||[]).length,3);
 assert.match(experience,/id="full-experience" aria-haspopup="dialog"/);
 const dialog=html.match(/<dialog id="experience-panel"[\s\S]*?<\/dialog>/)[0];
 assert.equal((dialog.match(/<article>/g)||[]).length,10);
 assert.match(html,/class="about-nav-link" href="\/about\/" aria-current="page"/);
 assert.match(html,/<a class="work-nav-link" href="\/">Work<svg class="nav-ink-ring"/);
 assert.match(html,/<h1 class="about-page-title">About\.<\/h1>/);
 assert.equal((html.match(/class="section-heading(?: experience-heading)? case-scene-content"/g)||[]).length,5);
});
