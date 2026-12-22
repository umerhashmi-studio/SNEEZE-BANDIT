"""End-to-end controls on Chromium. See the README for prerequisites."""
import math
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def play(browser, touch):
    width, height = (360, 780) if touch else (960, 540)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=touch, has_touch=touch)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(30000)
    page.goto((ROOT / ("Sneeze-Bandit.html" if touch else "index.html")).as_uri())
    client = page.context.new_cdp_session(page)
    press = page.tap if touch else page.click

    def wait_for(task):
        page.wait_for_function(
            'word => document.querySelector("#task").textContent.includes(word)', arg=task)

    def load(name):
        press(f'[aria-label="Load {name}"]')

    def fire(angle, power):
        box = page.locator("#pad").bounding_box()
        x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
        d = 12 + (min(110, min(width, height)*.24)-12)*power/100
        tx, ty = x+d*math.cos(math.radians(angle)), y-d*math.sin(math.radians(angle))
        if touch:
            for event, pts in [("touchStart", [dict(x=x,y=y)]),
                               ("touchMove", [dict(x=tx,y=ty)]),
                               ("touchEnd", [])]:
                client.send("Input.dispatchTouchEvent", dict(type=event, touchPoints=pts))
        else:
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(tx, ty)
            page.mouse.up()

    press("#play")
    load("Chicken")
    fire(22, 32)
    wait_for("spring")
    if touch:
        press("#undo")
        wait_for("brass")
        fire(22, 32)
        wait_for("spring")
    load("Chicken")
    fire(-5, 31)
    wait_for("tape")
    if touch:
        page.reload()
        press("#play")
        wait_for("tape")
    load("Tin")
    load("Ball")
    fire(4, 28)
    wait_for("green")
    fire(26, 59)
    wait_for("cart")
    load("Ball")
    fire(41, 72) if touch else fire(25, 66)
    wait_for("guard")
    if touch:
        page.reload()
        press("#play")
        wait_for("guard")
    for name in ("Pineapple", "Ball", "Chicken"):
        load(name)
    fire(55, 30)
    wait_for("tape")
    if touch:
        fire(41, 72)
        wait_for("Bounce")
        fire(-15, 26)
    else:
        fire(4, 28)
        wait_for("ramp")
        fire(12, 56)
    page.wait_for_selector("#overlay:not([hidden])")
    result = page.inner_text("#dialog")
    assert "Pineapple delivered!" in result and "8 shots" in result, result
    assert ("Ramp trick" in result) == (not touch)
    assert ("Clean run" in result) == (not touch)
    assert not errors, errors
    print("PASS", "touch, spring and checkpoints" if touch else "desktop, ramp and clean mark")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        app = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH"),
            args=["--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"])
        for touch_input in (False, True):
            play(app, touch_input)
        app.close()
