// Called only when the surrounding disclosure accepts an activation. Scheduling
// after React's update lets the fade return to the new open/closed background.
export function showDisclosureFeedback(element: HTMLElement | null): void {
    if (!element || typeof element.animate !== "function"
        || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    window.requestAnimationFrame(() => {
        if (!element.isConnected) return;
        for (const animation of element.getAnimations()) {
            if (animation.id === "app-disclosure-feedback") animation.cancel();
        }
        const animation = element.animate([
            { backgroundColor: "color-mix(in srgb, var(--bs-primary) 12%, var(--bs-body-bg))" },
            { backgroundColor: window.getComputedStyle(element).backgroundColor },
        ], { duration: 260, easing: "ease-out" });
        animation.id = "app-disclosure-feedback";
    });
}
