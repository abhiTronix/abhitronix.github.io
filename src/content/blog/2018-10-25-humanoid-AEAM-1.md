---
title: "Advanced Eyes Articulate Mechanism (AEAM)-1"
subtitle: 'Part-1: Designing, Testing, Modifications and Kinematics Synchronization'
scene: eye
tags:
  - Humanoid
  - Robotics
  - AEAM
  - Kinematics
---

Update: 25 October 2018

---

Today, I'm going to share my journey of developing a unique Robotic Advanced Eyes Articulate Mechanism, a hybrid design that can somewhat mimic the natural movement of Human eyes. I divided this post into multiple parts to
explain briefly the various stages of its development. So let's get to it!

## My Thoughts:

![](/img/in-post/manav/AEAM-1.jpg)

We are already very familiar with the structure of the human eye. I used to learn and draw its structure neatly to score better marks in my school examinations :D. But the human eye is much
more than we can imagine. The human eye is not only an organ which reacts to light and pressure; as a sense organ, it allows vision and helps to provide a three-dimensional, moving image, normally colored in daylight. The human eye can differentiate between about 10 million colors and is possibly capable of detecting a single photon. 
Can you imagine the resolution of a human eye? Maybe not, but here it is, according to [this article](https://clarkvision.com/imagedetail/eye-resolution.html), I quote:

> human eye really sees a larger field of view, close to 180 degrees. Let's be conservative and use 120 degrees for the field of view. Then we would see 120 * 120 * 60 * 60 / (0.3 * 0.3) = 576 megapixels. The full angle of human vision would require even more megapixels.

Isn't that amazing! 

## Designing:

> "We're fascinated with robots because they are reflections of ourselves." - Ken Goldberg

No doubt, the eye is one of the most complex parts of the human body. Therefore I went on a quest to experiment with various designs and research papers, and finally came up with a totally distinct and unique solution, i.e. **AEAM** *a.k.a.* **Advanced Eyes Articulate Mechanism**.
But the initial design wasn't practical and lacked many things, and this post and upcoming posts will show various changes/fixes and design innovations I made on the way to come up with a final design. 

### Initial Design:

![](/img/in-post/manav/AEAM-2.jpg)
The initial design was hugely inspired by an open-sourced Humanoid design called [**InMoov Humanoid**](https://inmoov.fr). The design covers almost all the aspects required for my design.

The design consists of:
- various 3D designed & printed parts
- 4x micro servos
- 2x tiny cameras
- 1x Nylon thread
- 1x 1~2mm copper/aluminum rods

I preferred my own control mechanism, and the controlling is done by:
- 1x [**Adafruit PCA9685 16-Channel Servo Driver**](https://learn.adafruit.com/16-channel-pwm-servo-driver?view=all) 
- 1x [**Arduino Uno**](https://store.arduino.cc/usa/arduino-uno-rev3)
- 1x decent variable Power Supply 

### Working and Testing:
* The initial design was controlled by 4 servos ([**Tower Pro Sg90**](https://www.towerpro.com.tw/product/sg90-7/), in my case), two servos on either side of the eyes provide flexible up-down and left-right motion to each eye respectively.
  * The controlling of these servos is done explicitly through [**Adafruit PCA9685 16-Channel Servo Driver**](https://learn.adafruit.com/16-channel-pwm-servo-driver?view=all) which can drive up to 16 servos over [**I2C**](https://www.elprocus.com/i2c-bus-protocol-tutorial-interface-applications/)  with only 2 pins.  The onboard PWM controller will drive all 16 channels simultaneously with no additional Arduino processing overhead. 
    * This driver talks to the [**Arduino Uno**](https://store.arduino.cc/usa/arduino-uno-rev3) (a microcontroller board based on the ATmega328P) which acts as the brain, over [**I2C**](https://www.elprocus.com/i2c-bus-protocol-tutorial-interface-applications/)  protocol with only 2 pins. *What's more, you can chain up to 62 of them to control up to 992 servos - all with the same 2 pins!*
* Anyways, the initial 4x servo design was controlled directly by the servos' rotational force, but I modified this design with a pull-push mechanism which is accomplished by nylon thread and carefully bent rods, which converts the rotational motion of the servos into translational motion. 
* These robotic eyes are embedded with tiny cameras (like [**FPV Cameras**](https://www.getfpv.com/fpv/cameras.html)), which provide human-retina-like seeing capabilities.

<iframe src="https://www.youtube-nocookie.com/embed/extUGuceefo" title="Video: Advanced Robotic Articulated Eye Mechanism (AEAM) - [Part-1]" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>

The initial design lacks many factors, such as:
1. Synchronization: Human eyes are synchronized to provide a nearly 180-degree Field of View. 
2. Variable Degree of Freedom: The initial design cannot control the Degree of Freedom of eyes which leads to unnatural movement of eyes, which kind of looks too spooky! 
3. Stress on servos due to Variable Degree of Freedom
4. Unnatural movement of eyes
5. No implementation of vision yet

### Modifications:

![](/img/in-post/manav/AEAM-3.jpg)
* EyeLids: The human eyelid is a thin fold of skin that covers and protects the human eye. The blink reflex protects the eye from foreign bodies. This feature made me think: why don't I incorporate this in my AEAM design to protect the cameras from dust and simultaneously provide shade in a bright light environment.
So I redesigned the AEAM parts in [**Solidworks**](https://www.solidworks.com/) and implemented this feature into the design. The only change in hardware is that the micro servo count increased from 4x to 6x, but the rest of the hardware remained the same.
Due to the limited space, I repositioned the servos a number of times in the design to get the optimal configuration.

* Secondly, I added a Bluetooth Module ([**HC-05**](https://wiki.eprolabs.com/index.php?title=Bluetooth_Module_HC-05) in my case) to remotely communicate with the Arduino microcontroller.

### Synchronization:
To tackle the synchronization problem, I decided to develop my own algorithms and Control System which incorporates the controlling of servos at a different level. The mechanism can be summarized as follows:
- The initial design mechanism stays as it is, but the servos are controlled through commands received over the Bluetooth module.
- The main brain and the control center is now [**Raspberry Pi**](https://www.raspberrypi.org/) (Raspberry Pi 3 Model B, in my case) which acts as a master (through its inbuilt Bluetooth) and talks to Arduino, which now acts as a slave, and thereby Arduino sends I2C signals in response to the command received by the Pi. These I2C signals then trigger the PCA9685 16-Channel Servo Driver, 
thus creating the necessary PWM signals to control the servos.
- The [**Raspberry Pi**](https://www.raspberrypi.org/) includes a flexible Python environment, which gives extra control over servo rotation.


Therefore, with the help of precisely implemented mathematical algorithms, I'm able to implement synchronized kinematics in the AEAM design. The final results can be seen as below:  

<iframe src="https://www.youtube-nocookie.com/embed/YDyEieAlE-0" title="Video: Advanced Robotic Articulated Eye Mechanism (AEAM ): [Part-2]" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>

After solving the synchronization problem, my next goal was to implement Deep Vision and a proper Field of View, and achieve stability in AEAM Vision. But that's all for future posts.
 
---

*Hey there, hope you enjoyed reading this article. If so, share it with your family & friends, and stay tuned for more ;)*
