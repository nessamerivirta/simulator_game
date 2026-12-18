export class Hud {
  private readonly health = document.querySelector<HTMLProgressElement>('#health')!;
  private readonly value = document.querySelector<HTMLElement>('#health-value')!;
  private readonly location = document.querySelector<HTMLElement>('#location-name')!;
  private readonly prompt = document.querySelector<HTMLElement>('#prompt')!;

  private nearby?: string;

  setLocation(name: string) {
    this.location.textContent = name;
  }

  setHealth(health: number, maxHealth: number) {
    this.health.max = maxHealth;
    this.health.value = health;
    this.value.textContent = `${health} / ${maxHealth}`;
  }

  setNearby(name?: string, verb = 'Talk to') {
    if (this.nearby === name) return;
    this.nearby = name;
    this.prompt.hidden = !name;
    if (name) this.prompt.textContent = `[E] ${verb} ${name}`;
  }
}
