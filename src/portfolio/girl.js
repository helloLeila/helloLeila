// All paths are registered to the 1254 px illustration. Only the head pivots,
// with a little overlap at the collar so the shoulders and bunny stay still.
const size = 1254;
const shoulders = new Path2D(`M0 528 L406 516 419 480 479 414 645 381
  710 380 767 420 817 453 858 494 H1254 V1254 H0Z`);
const head = new Path2D(`M0 0 H1254 V502 L849 491
  C802 463 821 444 774 456 Q762 424 699 441
  Q691 421 691 397 Q654 445 610 426 Q610 456 587 467
  Q569 494 534 506 L514 522 534 491 Q487 551 452 523 Q476 534 492 512
  Q480 519 468 510 Q512 516 510 434 Q480 421 474 436
  C467 465 465 457 449 473 Q440 482 444 496 Q418 503 401 538 H0Z`);

function drawShoulders(ctx, image) {
  ctx.save();
  ctx.fillStyle = "#261a21";
  ctx.fill(new Path2D("M758 420 Q786 414 806 438 L840 473 L800 458 L763 443Z"));
  ctx.clip(shoulders);
  ctx.drawImage(image, 0, 0);
  ctx.fillStyle = "#302124";
  ctx.fill(new Path2D("M414 510 Q433 451 472 440 C471 467 432 466 443 495Z"));
  // A small piece of the blue hood is behind the long lock on the left.
  ctx.fillStyle = "#848aca";
  ctx.fill(new Path2D("M491 455 L522 434 L584 467 L521 526 L461 498 L481 481Z"));
  ctx.fillStyle = "#777ebf";
  ctx.fill(new Path2D("M454 497 Q482 499 534 521 L513 536 Q467 534 454 520Z"));
  ctx.fillStyle = "#4e5388";
  ctx.fill(new Path2D("M500 447 Q506 461 564 490 L584 466 L546 433Z"));
  ctx.strokeStyle = "#29233f";
  ctx.lineWidth = 2.4;
  ctx.stroke(new Path2D("M446 497 Q452 491 478 504 L549 528"));
  ctx.restore();
}

function drawEye(ctx, image, center, side, x, y, blink) {
  ctx.save();
  ctx.translate(center, 264);
  ctx.scale(side, 1);
  // Local X points towards the temple for both eyes. The lid follows its
  // own curve, leaving the eye corners and brows in their original positions.
  const upper = new Path2D();
  upper.moveTo(-28, 11);
  upper.bezierCurveTo(-14, -11 + blink * 28, 12, -12 + blink * 29, 28, 0);
  if (blink > 0) {
    const skin = ctx.createLinearGradient(-28, 9, 28, 0);
    skin.addColorStop(0, "#ffe8cf");
    skin.addColorStop(1, "#eba17c");
    ctx.fillStyle = skin;
    ctx.fill(new Path2D("M-29 12 Q-17 -21 25 -16 L42 -4 26 8 Q4 20 -29 12Z"));
  }
  const opening = new Path2D(upper);
  opening.bezierCurveTo(24, 18, 3, 18, -28, 11);
  ctx.save();
  ctx.clip(opening);
  const white = ctx.createLinearGradient(0, -7, 0, 11);
  white.addColorStop(0, "#b99d94");
  white.addColorStop(0.8, "#fffaf7");
  ctx.fillStyle = white;
  ctx.fillRect(-30, -12, 60, 32);
  // Reuse the actual amber irises, including the original catchlights.
  ctx.scale(side, 1);
  ctx.translate(x * 7.5, y * 2.5);
  ctx.beginPath();
  ctx.arc(0, 0, 16.8, 0, 2 * Math.PI);
  ctx.clip();
  ctx.drawImage(image, center - 18, 246, 36, 36, -18, -18, 36, 36);
  ctx.restore();
  if (blink > 0) {
    upper.lineTo(37, -3);
    upper.bezierCurveTo(17, -16 + blink * 28, -16, -15 + blink * 28, -28, 11);
    ctx.fillStyle = "#502f25";
    ctx.fill(upper);
  }
  ctx.restore();
}

export function createGirl(canvas, image) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  // Rasterise the local SVG once, at its native resolution. Never filter a
  // frame or repeatedly resample the previous frame during pointer movement.
  const art = document.createElement("canvas");
  art.width = art.height = size;
  const original = art.getContext("2d");
  if (!original) return null;
  original.drawImage(image, 0, 0);
  return {
    eyeX: 645 / size,
    eyeY: 264 / size,
    draw(x, y, blink) {
      ctx.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const turned = Math.abs(x) + Math.abs(y) >= 0.003;
      if (!turned) {
        ctx.drawImage(art, 0, 0);
      } else {
        drawShoulders(ctx, art);
        ctx.translate(645, 443 + y * 4);
        ctx.rotate(x * 0.044);
        ctx.translate(-645, -443);
        ctx.save();
        ctx.clip(head);
        ctx.drawImage(art, 0, 0);
        ctx.restore();
      }
      if (blink || turned) {
        drawEye(ctx, art, 589.5, -1, x, y, blink);
        drawEye(ctx, art, 702, 1, x, y, blink);
      }
    },
  };
}
