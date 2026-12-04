import {LEVELS} from '../levels/levels.js';
const readCompleted=()=>{try{const value=JSON.parse(localStorage.getItem('ohm-completed-levels')||'[]');return LEVELS.map((_,index)=>value[index]===true)}catch{return LEVELS.map(()=>false)}};
export class LevelManager{
 constructor(){this.unlocked=Number(localStorage.getItem('ohm-unlocked')||1);this.records=JSON.parse(localStorage.getItem('ohm-records')||'{}');this.completedLevels=readCompleted()}
 get(index){return LEVELS[index]}
 isUnlocked(index){return index<this.unlocked}
 hasPassed(index){return this.completedLevels[index]===true}
 markCompleted(index){if(index<0||index>=LEVELS.length)return;this.completedLevels[index]=true;localStorage.setItem('ohm-completed-levels',JSON.stringify(this.completedLevels))}
 unlock(index){this.unlocked=Math.max(this.unlocked,index+1);localStorage.setItem('ohm-unlocked',String(this.unlocked))}
 saveRecord(index,score){this.records[index]=Math.max(this.records[index]||0,score);localStorage.setItem('ohm-records',JSON.stringify(this.records))}
 reset(){localStorage.removeItem('ohm-unlocked');localStorage.removeItem('ohm-records');localStorage.removeItem('ohm-completed-levels');this.unlocked=1;this.records={};this.completedLevels=LEVELS.map(()=>false)}
}