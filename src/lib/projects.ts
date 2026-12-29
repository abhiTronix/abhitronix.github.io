import type { ImageMetadata } from 'astro';
import csr from '@/assets/portfolio/csr.jpg';
import gcc from '@/assets/portfolio/gcc.webp';
import kropit from '@/assets/portfolio/kropit.webp';
import manav from '@/assets/portfolio/manav.jpg';
import matson from '@/assets/portfolio/matson.jpg';
import opencv from '@/assets/portfolio/opencv_tbb.png';
import stabilized from '@/assets/portfolio/Output_video.png';
import taugv from '@/assets/portfolio/taugv_csr.jpg';
import vidgear from '@/assets/portfolio/vidgear.png';

export interface Project {
  name: string;
  /** Year and month the project started, as `YYYY-MM`. */
  date: string;
  image: ImageMetadata;
  alt: string;
  text: string;
  skills: string[];
  link: { href: string; label: string };
}

const projects: Project[] = [
  {
    name: 'VidGear',
    date: '2019-03',
    image: vidgear,
    alt: 'VidGear logo',
    text: 'A high-performance framework that provides an all-in-one video processing solution for building real-time applications in Python. It is an easy-to-use, highly extensible, multi-threaded and asyncio wrapper around specialized libraries like OpenCV, FFmpeg, ZeroMQ, picamera, Starlette and python-mss.',
    skills: ['Python', 'Computer Vision', 'Video Stabilization', 'Multi-Threading', 'Raspberry Pi'],
    link: { href: 'https://github.com/abhiTronix/vidgear', label: 'GitHub' },
  },
  {
    name: 'TAUGV-CSR',
    date: '2018-06',
    image: taugv,
    alt: 'The TAUGV-CSR ground vehicle',
    text: 'A Tactically Assisted Unmanned Ground Vehicle with a Crawling Surveillance Robot attached. It provides remote surveillance and can maneuver over varied terrain.',
    skills: ['Robotics (ROS)', 'Computer Vision', 'Machine Learning', 'Embedded Systems'],
    link: { href: 'https://sites.google.com/view/taugv-csr/home', label: 'Overview' },
  },
  {
    name: 'Crawling Surveillance Robot',
    date: '2018-06',
    image: csr,
    alt: 'Four-legged, spider-like robot with a bright blue light, standing on a glass table',
    text: 'The spider-like, four-legged half of TAUGV-CSR. It rides docked on the ground vehicle, then walks off to crawl through small spaces such as ventilation shafts and pipes. Its camera sends live video back through the vehicle, and bright LEDs help it see at night.',
    skills: ['Robotics', 'Embedded Systems'],
    link: { href: 'https://sites.google.com/view/taugv-csr/home', label: 'Overview' },
  },
  {
    name: 'Manav Humanoid',
    date: '2018-11',
    image: manav,
    alt: '3D printed Manav humanoid head',
    text: 'An autonomous, AI-driven robot with a human body structure and behavior (biomechanics) that replicates human cognition. It interacts with its environment through natural language processing and perception built on deep learning and computer vision.',
    skills: ['Robotics (ROS)', 'Deep Learning', 'Computer Vision', 'Raspberry Pi'],
    link: { href: '/archive/?tag=Humanoid', label: 'Read the build posts' },
  },
  {
    name: 'KropiT: AI-powered face cropper',
    date: '2020-07',
    image: kropit,
    alt: 'KropiT in two steps: pick a photo, get the cropped faces',
    text: 'An Android app, formerly known as PiciT, for profile pictures and passport-size photos. Add your images and it finds, crops and aligns every face at the press of a button.',
    skills: ['Android', 'Deep Learning', 'Computer Vision'],
    link: { href: 'https://kropit.wordpress.com/', label: 'Try it' },
  },
  {
    name: 'Matson: the talking AI',
    date: '2017-08',
    image: matson,
    alt: 'Matson counting three raised fingers on a camera feed',
    text: 'A hybrid of speech recognition, deep learning and computer vision, built on the open-source Jasper voice assistant. It is made for Internet of Things devices with little memory, such as the Raspberry Pi, and can learn, recognize and respond in real time.',
    skills: ['Deep Learning', 'Computer Vision', 'Raspberry Pi'],
    link: { href: '/2018/12/20/humanoid-Brain-3/#matson-the-talking-ai', label: 'Overview' },
  },
  {
    name: 'MeshFlow video stabilization',
    date: '2018-12',
    image: stabilized,
    alt: 'Video frame before and after stabilization, side by side',
    text: 'A research project that re-implements a video stabilization method from scratch in Python with OpenCV, NumPy and SciPy. It uses the MeshFlow motion model: a spatially smooth, sparse motion field with motion vectors only at the mesh vertices.',
    skills: ['Computer Vision', 'Video Stabilization', 'Python'],
    link: { href: '/2018/11/30/humanoid-AEAM-3/#2-meshflow-controlled-video-stabilization', label: 'Overview' },
  },
  {
    name: 'Raspberry Pi GCC cross and native compilers',
    date: '2018-09',
    image: gcc,
    alt: 'Raspberry Pi GCC toolchains banner',
    text: 'Automated Bash scripts that produce precompiled GCC toolchains for the Raspberry Pi. Use them natively on the Pi with full C++17, or on any Linux system to cross-compile programs that need more memory than the Pi has.',
    skills: ['GCC Toolchains', 'Raspberry Pi'],
    link: { href: 'https://sourceforge.net/projects/raspberry-pi-cross-compilers', label: 'SourceForge' },
  },
  {
    name: 'OpenCV + TBB for Raspberry Pi',
    date: '2017-12',
    image: opencv,
    alt: 'OpenCV package opened in the Raspberry Pi package installer',
    text: 'Optimized, precompiled OpenCV 4.0.0 binaries with TBB (2018 Update 6) for the Raspberry Pi 3.',
    skills: ['Raspberry Pi', 'Computer Vision', 'Multi-Processing'],
    link: { href: 'https://github.com/abhiTronix/OpenCV_Raspberry_pi_TBB', label: 'GitHub' },
  },
];

/** Newest first. */
export default projects.sort((a, b) => b.date.localeCompare(a.date));
