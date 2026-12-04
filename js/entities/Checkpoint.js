export class Checkpoint {
  constructor(data, index) {
    this.x = data.x;
    this.y = data.y;
    this.w = 32;
    this.h = 80;
    this.active = Boolean(data.active);
    this.index = index;
  }
  draw(ctx, time) {
    ctx.save();
    ctx.strokeStyle = this.active ? "#76e9a4" : "#667895";
    ctx.shadowColor = this.active ? "#76e9a4" : "transparent";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x + this.w / 2, this.y + this.h);
    ctx.lineTo(this.x + this.w / 2, this.y);
    ctx.stroke();
    ctx.fillStyle = this.active ? "#76e9a4" : "#31425c";
    ctx.fillRect(this.x + 5, this.y + 5, 22, 18);
    ctx.fillStyle = "#101a2c";
    ctx.fillRect(this.x + 10, this.y + 10, 12, 8);
    ctx.restore();
  }
}
