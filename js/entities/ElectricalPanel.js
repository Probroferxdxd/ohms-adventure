export class ElectricalPanel {
  constructor(data, activated = false) {
    Object.assign(this, data);
    this.activated = activated;
    this.pulse = 0;
  }
  update(dt) {
    this.pulse += dt;
  }
  draw(ctx, time) {
    const active = this.activated;
    ctx.save();
    ctx.shadowColor = active ? "#61ec9c" : "#56e4ef";
    ctx.shadowBlur = 13 + Math.sin(time * 4) * 4;
    ctx.fillStyle = "#101d31";
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.strokeStyle = active ? "#61ec9c" : "#56e4ef";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x + 1, this.y + 1, this.w - 2, this.h - 2);
    ctx.shadowBlur = 3;
    ctx.fillStyle = active ? "#61ec9c" : "#ffd764";
    ctx.fillRect(this.x + 10, this.y + 11, 8, 8);
    ctx.fillStyle = "#6c829f";
    ctx.fillRect(this.x + 23, this.y + 11, 24, 3);
    ctx.fillRect(this.x + 23, this.y + 20, 18, 3);
    ctx.restore();
  }
}
