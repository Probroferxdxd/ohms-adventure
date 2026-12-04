export class Platform {
  constructor(data) {
    Object.assign(this, data);
  }
  draw(ctx, time, active) {
    if (this.kind === "hazard") {
      ctx.save();
      ctx.shadowColor = "#ff405f";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#761c39";
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.fillStyle = "#ff5474";
      for (let x = this.x + 3; x < this.x + this.w; x += 9) {
        const h = 10 + Math.sin(time * 12 + x) * 5;
        ctx.fillRect(x, this.y + this.h - h, 3, h);
      }
      ctx.restore();
      return;
    }
    if (this.kind === "gate") {
      if (active) {
        ctx.save();
        ctx.strokeStyle = "#50e698";
        ctx.shadowColor = "#50e698";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x + 2, this.y + 2, this.w - 4, this.h - 4);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.fillStyle = "#5d2642";
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.fillStyle = "#ff6b81";
      ctx.shadowColor = "#ff667c";
      ctx.shadowBlur = 12;
      for (let y = this.y + 6; y < this.y + this.h; y += 13)
        ctx.fillRect(this.x + 5, y, this.w - 10, 3);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = "#16233a";
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = "#324668";
    ctx.fillRect(this.x, this.y, this.w, 4);
    ctx.fillStyle = "#263653";
    for (let x = this.x + 12; x < this.x + this.w; x += 40)
      ctx.fillRect(x, this.y + 4, 2, this.h - 4);
    ctx.restore();
  }
}
