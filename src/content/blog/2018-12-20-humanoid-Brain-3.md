---
title: "Designing a Humanoid Brain-3"
subtitle: 'Part-3: Introduction to Matson AI'
scene: brain
tags:
  - Humanoid
  - Deep Learning
  - Matson
  - Deep Vision
  - Speech Recognition
  - Artificial Intelligence
---

Update: 20 December 2018

---

Today, I'm going to discuss my ambitious AI project, started back in 2017, an Artificially Intelligent Entity, named **Matson AI**, that still exists on my [*Raspberry Pi*](https://www.raspberrypi.org/). I've been developing it since, but never got a chance to properly document it. So through this post, I'll try to briefly cover different aspects of my AI and will lay down the foundation of building a Humanoid brain. So let's get to it!


## Initial Thoughts and Roadmap:
![](/img/in-post/manav/brain-3-1.jpg)
Well, after completing my graduation, I got my first [*Raspberry Pi*](https://www.raspberrypi.org/) on my birthday, just for my research. [*Raspberry Pi*](https://www.raspberrypi.org/), as we are all quite familiar with, at $35 (or less, depending on which model you buy), is one of the world's least expensive and most versatile tiny computers. [*Raspberry Pi*](https://www.raspberrypi.org/)s with 512MB to 1GB of RAM, can be used for a wide variety of helpful projects, from powering homemade robots to serving as home theater PCs. But in my case [*Raspberry Pi*](https://www.raspberrypi.org/) is more than just a tiny computer for fun projects; I have spent countless hours exploring its endless possibilities by pushing its performance to the limit. I have done everything from a server to crypto mining, robotics, and more specifically complex CPU-intensive deep learning and vision experiments and projects on my Pi. So basically it's made me familiar with an environment where I test my deep-learning algorithms without a worry, plus the huge community support for [*Raspberry Pi*](https://www.raspberrypi.org/) helped me a lot.

### Roadmap:
![](/img/in-post/manav/brain-3-2.jpg)
Well, I started experimenting with basic Python algorithms and then moved on to more complex algorithms eventually. I wanna give a huge shoutout to Adrian Rosebrock for making me understand various computer vision applications practically through his articles; you can find them [*here*](https://www.pyimagesearch.com/). While getting involved in various deep-learning and computer vision programs, I came across an awesome project called [*Jasper*](https://jasperproject.github.io/#about) - *i.e. an open source platform for developing always-on, voice-controlled applications and your own virtual voice assistant on [*Raspberry Pi*](https://www.raspberrypi.org/)*. I was amazed by its working through modules which respond to various voice-activated commands and execute them in response. But sadly it is only limited to a few modules with basic limited functionality like turning on music, news, notifications etc. So I decided to fork it and then work on it. The idea behind creating **Matson** was to be able to integrate every present-day Deep Learning (*like Character recognition*) and Computer Vision (*like Image Recognition*) algorithms in [*Jasper*](https://jasperproject.github.io/#about) while maintaining its current features so that we implement human-brain-like capabilities on any existing hardware that requires onboard intelligence involving learning, recognizing, processing and executing complex deliberate responses in real-time.

## Matson: The talking AI
**Matson** is a [*Jasper*](https://jasperproject.github.io/#about) based human-like artificial intelligence which can learn (deep learning), recognize (see, listen) and respond (talk) in real-time, made exclusively for Internet of Things devices (*currently exists on [Raspberry Pi](https://www.raspberrypi.org/)*), created in the first place to be embedded on any existing system/hardware that requires onboard intelligence on the go. 


**Matson** is *a wrapper around Jasper's speech recognition library, providing it with additional artificial intelligence functionality that makes it a hybrid of three major AI domains i.e. Speech Recognition, Deep learning, and Computer Vision all at one place.* An additional layer of algorithms was constructed and heavy modifications to the current Jasper library were made to create this flexible (multi-tasking), robust but lightweight ([*Raspberry Pi*](https://www.raspberrypi.org/) optimized), yet powerful (multiprocessing) **Matson** AI. 


I also built the first [*OpenCV*](https://opencv.org/) compatible TBB *a.k.a.* [**Threading Building Blocks**](https://www.threadingbuildingblocks.org/) with VFVP3 & NEON support, exclusive for [*Raspberry Pi*](https://www.raspberrypi.org/), more details [*here*](https://github.com/abhiTronix/OpenCV_Raspberry_pi_TBB), ***which enables multi-threading in many [OpenCV](https://opencv.org/) algorithms and achieves a significant 3x~5x increase in performance on [Raspberry Pi](https://www.raspberrypi.org/).***

### Applications:
Some of the real-time applications of **Matson** are as follows:
#### 1. Real-time Single Object Detection And Classification:
In this I combined two deep-learning algorithms in real-time, namely:
![](/img/in-post/manav/brain-3-3.png)*Detection-a process of identification.*
![](/img/in-post/manav/brain-3-4.png)*Classification-categorization of the object based on previously defined classes or types.*  

While both methods are based on discernible properties of the object, classification could take arbitrary boundaries based on the problem domain and independent of detection. Unfortunately, you need hundreds of GBs of RAM to run a super complex supervised machine learning problem. Thankfully, there is something called “Transfer Learning” which enables us to use pre-trained models from other people by making small changes. So by utilizing pre-trained models in my AI and combining them with multiprocessing in Python, I was able to achieve a decent rate on my [*Raspberry Pi*](https://www.raspberrypi.org/) as seen in the video below. The [*OpenCV*](https://opencv.org/) library is used to retrieve frames.
<iframe src="https://www.youtube-nocookie.com/embed/JfbYQujKexA" title="Video: [ Raspberry Pi ] Matson A.I. - ANN based Real-Time Object Detection &amp; Classification" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>  


#### 2. Real-time Face Detection And Recognition:
Involves a hybrid of deep-learning and computer-vision algorithms in real-time, namely:
* **Face detection** can be regarded as a specific case of object-class detection. Face-detection algorithms focus on the detection of frontal human faces. It is analogous to image detection in which the image of a person is matched bit by bit. Image matches with the image stored in database. Any facial feature changes in the database will invalidate the matching process.
* **Facial recognition** is a technology capable of identifying or verifying a person from a digital image or a video frame. It works by comparing selected facial features from the given image with faces within a database. Facial Features can be extracted using an amazing Deep learning library such as [**dlib**](https://dlib.net/). On the Labeled Faces in the Wild (LFW) dataset the [**dlib**](https://dlib.net/)'s network is comparable to other state-of-the-art methods, reaching 99.38% accuracy.
![](/img/in-post/manav/brain-3-5.jpg)
Face detection is used in biometrics, often as a part of (or together with) a facial recognition system. Given the bounding box of the face obtained by the face detector, we can apply [**dlib**](https://dlib.net/)’s facial landmark predictor to obtain 68 salient points used to localize the eyes, eyebrows, nose, mouth, and jawline. Thus based on it, our network quantifies the faces, constructing the 128-d embedding (quantification) for each face. More detailed information can be found [*here*](https://www.pyimagesearch.com/2018/06/18/face-recognition-with-opencv-python-and-deep-learning/). 
![](/img/in-post/manav/brain-3-6.jpg)
It produced the following results:
<iframe src="https://www.youtube-nocookie.com/embed/PRC1KHN59zM" title="Video: REAL-TIME FACE DETECTION AND RECOGNITION" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>  



#### 3. Real-time Hand Gestures Recognition:
![](/img/in-post/manav/brain-3-7.jpg)
* Involves segmentation of the foreground object from a cluttered background in real-time. Thus, the entire problem could be solved using 2 simple steps -
* Find and segment the hand region from the video sequence.
* Count the number of fingers from the segmented hand region in the video sequence.
The real-time video is as follows:
<iframe src="https://www.youtube-nocookie.com/embed/M1mzkI9zN2A" title="Video: REAL-TIME HAND GESTURES RECOGNITION" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>  



#### 4. Real-time Pupil Detection And Tracking:
![](/img/in-post/manav/brain-3-8.png)
In this I utilize [**dlib**](https://dlib.net/)'s face landmark points to estimate the eye region. Then use the contrast caused by the white and dark regions of the eyeball, together with contours, to estimate the center of the pupil. The real-time results are as follows:

<iframe src="https://www.youtube-nocookie.com/embed/kYsCkaqmI9Q" title="Video: REAL-TIME PUPIL DETECTION AND TRACKING" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>  
  

#### 5. Real-time Multiple Objects Detection And Tracking:
![](/img/in-post/manav/brain-3-9.jpg)
To accomplish our multi-object tracking task, we leveraged [*OpenCV*](https://opencv.org/)’s **cv2.MultiTracker_Create** function. This method allows us to instantiate single object trackers (as seen above) and then add them to a class that updates the locations of objects. I'm using color segmentation to recognize the color of the balls and then using the tracker. The real-time results are as follows:

<iframe src="https://www.youtube-nocookie.com/embed/9kXjFBk_x84" title="Video: REAL-TIME MULTIPLE OBJECTS DETECTION AND TRACKING" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>  



## Conclusion:

Hence, through this post, we briefly explained Matson AI and its applications, and laid the foundation that Matson AI is ideal for our Humanoid brain, but with some additional modification, so that it can communicate with Arduino in real-time. But that's for the upcoming post, so Stay tuned for more. 

---

*Hey there, hope you enjoyed reading this article. If so, share it with your family & friends! So stay tuned and stay creative ;)*