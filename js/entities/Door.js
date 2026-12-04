export class Door {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 46;
    this.h = 100;
  }
  draw(ctx, open, time) {
    ctx.save();
    ctx.shadowColor = open ? "#67e8a1" : "#bd70ff";
    ctx.shadowBlur = 17;
    ctx.strokeStyle = open ? "#67e8a1" : "#bd70ff";
    ctx.lineWidth = 3;
    ctx.strokeRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = open ? "rgba(80,230,150,.1)" : "rgba(125,64,180,.15)";
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = open ? "#67e8a1" : "#bd70ff";
    ctx.fillRect(this.x + 17, this.y + 42 + Math.sin(time * 4) * 7, 12, 12);
    ctx.restore();
  }
}
