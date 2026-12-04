export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
  }

  // Keep the target centered when the level is larger than the viewport.
  // At each map edge, clamp the view so it never shows space outside the map.
  follow(target, worldWidth, worldHeight, viewWidth = 1280, viewHeight = 720) {
    // Entities such as Player expose position directly but keep their size in
    // an independent hitbox. Accept either that entity shape or a plain AABB.
    const bounds = target.hitbox ?? target;
    const maxX = Math.max(0, worldWidth - viewWidth);
    const maxY = Math.max(0, worldHeight - viewHeight);
    const targetCenterX = bounds.x + bounds.w / 2;
    const targetCenterY = bounds.y + bounds.h / 2;

    this.x = Math.max(0, Math.min(maxX, targetCenterX - viewWidth / 2));
    this.y = Math.max(0, Math.min(maxY, targetCenterY - viewHeight / 2));
  }
}
