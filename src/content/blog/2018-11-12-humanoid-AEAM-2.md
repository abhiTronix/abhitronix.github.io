---
title: "Advanced Eyes Articulate Mechanism (AEAM)-2"
subtitle: 'Part-2: Deep Vision integration and Revamping Field of View (FoV)'
scene: eye
tags:
  - Humanoid
  - Robotics
  - Deep Vision
  - OpenCV
  - AEAM
  - Detection
  - Tracking
  - Artificial Intelligence
---

Update: 12 November 2018

---

In continuation of my previous post of developing a unique Robotic Advanced Eyes Articulate Mechanism, a hybrid design that can somewhat mimic the natural movement of human eyes, today I'm going to talk about more modifications
made to the original design on the way to come up with a final robust design. So let's get to it without wasting time!

## My Thoughts:
![](/img/in-post/manav/AEAM-2-1.jpeg)
> "Do you wonder, How do robots “see”, respond to and learn from their interactions with the world around them?"  

Well, this is the fascinating field of visual intelligence, which allows a robot to “*sense*” and “*recognize*” the surrounding environment. It also enables a robot to “learn” from the memory of past experiences by extracting patterns in visual signals.
It involves extracting statistically meaningful patterns in data that support classification, regression, and clustering. Then with the help of studying Computer Vision and Machine Learning together, we could build a recognition algorithm that can learn from data and adapt to new environments.
So, we will be utilizing dlib, [**OpenCV**](https://github.com/abhiTronix/OpenCV_Raspberry_pi_TBB) and other awesome Computer Vision & Machine Learning libraries, and will implement real examples of video stabilization, recognition of 3D objects, coding a classifier for objects in our Humanoid Deep Vision.
 
---

## Deep Vision integration:

> “AI winters were not due to imagination traps, but due to lack of imaginations. Imaginations bring order out of chaos. Deep learning with deep imagination is the road map to AI springs and AI autumns.” ― Amit Ray

Computer vision is an interdisciplinary scientific field that deals with how computers can be made to gain a high-level understanding from digital images or videos. From the perspective of engineering, it seeks to automate tasks that the human visual system can do.  


The [**FPV Cameras**](https://www.getfpv.com/fpv/cameras.html) in [**AEAM**](https://abhitronix.github.io/2018/10/25/humanoid-AEAM-1/#designing) eyes will be utilized for providing Vision in our Humanoid. My primary goal is to initially implement & develop a basic computer vision algorithm (like Ball Detection & Tracking) in my [**AEAM**](https://abhitronix.github.io/2018/10/25/humanoid-AEAM-1/#designing) and then move on to more complex machine learning algorithms. This post is inspired by the awesome post by *Adrian Rosebrock*. Check it out [*here*](https://www.pyimagesearch.com/2015/09/14/ball-tracking-with-opencv/) and [*here*](https://www.pyimagesearch.com/2015/09/21/opencv-track-object-movement/).


The [**AEAM**](https://abhitronix.github.io/2018/10/25/humanoid-AEAM-1/#designing)'s Deep Vision is simplified into two stages which are explained briefly as follows:
  * Ball Detection & Tracking:
      * Feature Extraction
      * Localization
      * Classification
      * Direction Finding
  * Control Flow:
    * Processing and Command Generation
    * Transmission
    * Signal generation and Motion
    * Feedback Reception
  

### A. Ball Detection & Tracking:
![](/img/in-post/manav/AEAM-2-2.jpg)
The proposed Ball detection and tracking architecture is as follows:
1. **Feature Extraction:** uses color segmentation in a defined color-space to extract features of interesting objects (i.e. the required colored objects) in the frame. Tip: *Use of blur Filter tends to improve the Color Detection in a noisy image.* 
2. **Localization:** isolates and segments objects in very small and noisy pixel patches by applying thresholding on the detected features, followed by non-maxima suppression. The extraction of objects in saliency maps together with advanced image enhancement techniques such as bilateral filtering makes the approach feasible for a wide range of outdoor scenarios with unknown backgrounds. Also, a series of erosions and dilations remove any small blobs that will be left on the object mask.
3. **Classification:** is very fast and we compute the minimum enclosing circle of the blob, and then compute the center (x, y)-coordinates (i.e. the “centroids”) of the object to be detected.
4. **Direction Finding:** which can be done by computing the deltas, i.e. the difference between the x and y coordinates of the current frame and a frame towards the end of the frame buffer in a queue of captured frames. 


### B. Control Flow:  
![](/img/in-post/manav/AEAM-2-3.jpg)
The [**AEAM**](https://abhitronix.github.io/2018/10/25/humanoid-AEAM-1/#designing)'s Control System acts as an **Artificially Intelligent Robot**, where both the Robotics and Computer Vision aspects work in harmony to produce desirable results, which as a whole can be summarized as follows:
1. **Processing and Command Generation:** In this stage, the Raspberry Pi's Python program generates a special set of commands in response to values generated in the previous step, and feedback received from the [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3). These commands are user-defined and hardware-specific strings generated in Python that an [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3) is able to understand. 
2. **Transmission:** In this stage, the Raspberry Pi communicates with the [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3) over the Bluetooth channel, where the Raspberry Pi's inbuilt Bluetooth communicates with the [**HC-05**](https://wiki.eprolabs.com/index.php?title=Bluetooth_Module_HC-05)  Bluetooth module. The [**HC-05**](https://wiki.eprolabs.com/index.php?title=Bluetooth_Module_HC-05)  module then serially transfers the data received from the Raspberry Pi to the [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3) pins.
3. **Signal generation and Motion:** In response to the serial data received by [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3), it starts the [**I2C**](https://www.elprocus.com/i2c-bus-protocol-tutorial-interface-applications/)  protocol with [**Adafruit PCA9685 16-Channel Servo Driver**](https://learn.adafruit.com/16-channel-pwm-servo-driver?view=all). The module generates the required PWM signal which makes the servo move. So, according to the pulse width and time period of the PWM signal, the servo starts to rotate clockwise or counter-clockwise, generating the required rotational motion.
4. **Feedback Reception:** The [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3) generates a feedback signal in response to the motion, and this feedback is transmitted back to the Raspberry Pi, telling it that motion was successfully executed and [**Arduino**](https://store.arduino.cc/usa/arduino-uno-rev3) is ready to receive another command.  
    This cycle continues over each frame, which provides real-time performance as seen in the video below:

<iframe src="https://www.youtube-nocookie.com/embed/1efCJBKpQ1I" title="Video: Advanced Robotics Eyes Articulate Mechanism (AEAM): [Part-3]" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>

From this video, we can observe that:
* The Field of View (FoV) is very narrow/limited.
* Low-quality video and more false-positive detections
* Jitteriness at the output  

---

## Reworked Field of View(FoV):
In the initial approach (as discussed above), I narrowed the Field of View (FoV) of AEAM to limit diverse kinematic distortions caused by false-positive results in the low-quality video received from [**FPV Cameras**](https://www.getfpv.com/fpv/cameras.html). It was a temporary but not practical solution to this problem. So I ran a number of experiments and came up with the following solutions:
* **Switching to a more robust color space:** Since I'm using color segmentation to detect the object, the color space is highly affected by the effect of different lighting conditions. So in accordance with various external lighting conditions, I have to decide on a robust color detection system for my humanoid. More detailed information on this topic can be found [*here*](https://www.learnopencv.com/color-spaces-in-opencv-cpp-python/).
* **Slowing Rough Swift Servo Motions:** To minimize distortion due to jitteriness caused by sudden servo motion, I replaced my kinematic motion values with a set of precisely calculated ones (by trial-and-error experiments), so that the servos can rotate precisely and with minimal speed. It is now able to compensate for any rough X-Y translations into a rather smoother camera translation without blurring out or losing targets, thus minimizing the false-positive results. 
* **Frame by Frame Calibration:** The idea here was that the features/data of each frame are tracked, stored and calibrated prior to the next frame and this filters out unwanted values.

<iframe src="https://www.youtube-nocookie.com/embed/HTxZ2Rk8wgM" title="Video: Advanced Robotics Eyes Articulate Mechanism (AEAM): [Part-4]" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>

### Conclusion: 
As can be seen in the video, the [**AEAM**](https://abhitronix.github.io/2018/10/25/humanoid-AEAM-1/#designing)'s output still quivers while in motion. This can be eliminated by applying Video Stabilization, which is a work in progress. So stay tuned for the next post!

---

*Hey there, hope you enjoyed reading this article. If so, share it with your family & friends! So stay tuned and stay creative ;)*
