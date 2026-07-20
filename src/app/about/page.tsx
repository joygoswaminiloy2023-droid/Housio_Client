'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    FaHome,
    FaUsers,
    FaAward,
    FaChartLine,
    FaShieldAlt,
    FaHeart,
    FaStar,
    FaBuilding,
    FaMapMarkerAlt,
    FaClock,
    FaPhone,
    FaEnvelope,
    FaLinkedinIn,
    FaTwitter,
    FaFacebook,
    FaInstagram
} from 'react-icons/fa';
import { MdCheck } from 'react-icons/md';
import FadeIn from '@/components/animations/FadeIn';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const AboutPage = () => {
    const stats = [
        { icon: FaHome, value: '10K+', label: 'Properties Sold' },
        { icon: FaUsers, value: '8.5K+', label: 'Happy Clients' },
        { icon: FaAward, value: '12', label: 'Industry Awards' },
        { icon: FaChartLine, value: '98%', label: 'Satisfaction Rate' },
    ];

    const values = [
        {
            icon: FaShieldAlt,
            title: 'Trust & Transparency',
            description: 'We believe in honest, transparent dealings with our clients.',
        },
        {
            icon: FaHeart,
            title: 'Client First',
            description: 'Your satisfaction and happiness is our top priority.',
        },
        {
            icon: FaStar,
            title: 'Excellence',
            description: 'We strive for excellence in everything we do.',
        },
        {
            icon: FaBuilding,
            title: 'Innovation',
            description: 'Using cutting-edge AI to find your dream property.',
        },
    ];

    const team = [
        {
            name: 'Mumtahina Maria',
            role: 'CEO & Founder',
            image: 'https://scontent.fdac41-1.fna.fbcdn.net/v/t39.30808-6/594684942_1342306840711661_8383507077302322497_n.jpg?stp=dst-jpg_tt6&cstp=mx848x845&ctp=s848x845&_nc_cat=110&ccb=1-7&_nc_sid=a5f93a&_nc_eui2=AeH8KbJVBjaXfAyG5mbNSKDx28ljfwhNk4vbyWN_CE2Ti4x9yl7umJTlrx84AlYN6OM3WDOpVGmXcbkcB_rD-X9j&_nc_ohc=wPcAcvFwaM8Q7kNvwEPb9Vj&_nc_oc=AdqY5JuNIQWscFM9i_llEvMxLsKJXW46QCn15wtTS9WjlW7LdQZvBsQzREjnGYOe4Gc&_nc_zt=23&_nc_ht=scontent.fdac41-1.fna&_nc_gid=8H9YfQvWheGbB3zQwu0XDQ&_nc_ss=7b2a8&oh=00_AQDM7ITLG5Ro_Ldo0gMXLOB07qNZj6ljKD0UoFaC43qipQ&oe=6A61D213',
        },
        {
            name: 'Joy Goswami Niloy',
            role: 'Head of AI',
            image: 'https://scontent.fdac41-2.fna.fbcdn.net/v/t39.30808-6/485197559_122146122398393775_2096738610862340883_n.jpg?stp=dst-jpg_tt6&cstp=mx1020x1015&ctp=s1020x1015&_nc_cat=106&ccb=1-7&_nc_sid=a5f93a&_nc_eui2=AeEXvq76JksxqXbkMsKyNLxBAE6dk-sZG1EATp2T6xkbUXNvf986s1mSd1F-X4v0fUyuAss31ZDXX9OtXjg8kuZs&_nc_ohc=QyzO6xR-uVAQ7kNvwFmC4nF&_nc_oc=Adr1cMFUi-1BpTm2w-vNZo8TYDVyfF35B-QZVqr7Jk6CykZWIYgXYOpjHnd9Rme-tZg&_nc_zt=23&_nc_ht=scontent.fdac41-2.fna&_nc_gid=dtN5C9USXFtSmIUrT26pHA&_nc_ss=7b2a8&oh=00_AQDTrCyQbu7dyvuh_KsYbGME4GtriUNzksdp3M1ZffeefQ&oe=6A61DD25',
        },
        {
            name: 'SA.Ornob',
            role: 'Head of Sales',
            image: 'https://scontent.fdac41-2.fna.fbcdn.net/v/t39.30808-6/479519360_1146155693671199_718390459171103656_n.jpg?stp=dst-jpg_tt6&cstp=mx954x960&ctp=s954x960&_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeFSJmAV3W6DyvR-JKOWaf4U_jFN7z6dCGD-MU3vPp0IYOZHO1M4c9OUP8yvdlW_bAgpnxYiLdY0nzZsE_G869Ox&_nc_ohc=1ZzGyNfhT7cQ7kNvwGMPJQq&_nc_oc=Adr-StS1WJWwumXbS_709foUHBt9JtserOZ5mpL8nl3UQL19NwXHVugb3_jnM1dqzb4&_nc_zt=23&_nc_ht=scontent.fdac41-2.fna&_nc_gid=xjWWO4qJW7omZMh_kEQ8lQ&_nc_ss=7b2a8&oh=00_AQAo15DHEv3xMlVoz5tlWfx8NktR2iB6iGHgTQZNjNIfvw&oe=6A61E15D',
        },
        {
            name: 'MD Araf ISlam',
            role: 'Head of Marketing',
            image: 'https://scontent.fdac41-1.fna.fbcdn.net/v/t39.30808-6/485139618_1710239449559408_746299182129887167_n.jpg?stp=dst-jpg_tt6&cstp=mx959x960&ctp=s959x960&_nc_cat=100&ccb=1-7&_nc_sid=a5f93a&_nc_eui2=AeE5cKqcwPlw1anm1qmNJQoPMDz04YXxGM0wPPThhfEYzSzMc0oFQtQtbVG6g9E71SUnaopciOWOiiw3IC0qaDyV&_nc_ohc=mZNrlBBLSO8Q7kNvwHdLws_&_nc_oc=Ado5DYqlN6w5mkhmYRA2KJO_QOzZZwV2tthx6otMgtHzpWrDDPgcdC-2t8HV_CVOPJ8&_nc_zt=23&_nc_ht=scontent.fdac41-1.fna&_nc_gid=3KdlL24fRTznLVNUM6d7pw&_nc_ss=7b2a8&oh=00_AQDMz3tY5pYzb9Mz5rJ-EwygENsE3DTiATmdnVn3elTnCA&oe=6A61E9CD',
        },
    ];

    return (
        <>
            <Navbar></Navbar>
            <div className="min-h-screen bg-gradient-to-br from-[#FAF8F7] via-white to-[#F5F0EE]">
                {/* Hero Section */}
                <section className="relative min-h-[80vh] flex items-center overflow-hidden">
                    <div className="absolute inset-0">
                        <div className="absolute top-20 right-20 w-72 h-72 bg-[#FF5E14]/5 rounded-full blur-3xl" />
                        <div className="absolute bottom-20 left-20 w-96 h-96 bg-[#FF5E14]/5 rounded-full blur-3xl" />
                    </div>

                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <FadeIn>
                                    <span className="inline-block px-4 py-2 bg-[#FF5E14]/10 text-[#FF5E14] rounded-full text-sm font-semibold mb-6">
                                        About Luxe AI
                                    </span>
                                </FadeIn>

                                <FadeIn delay={0.1}>
                                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#1A1A1A] mb-6 leading-tight">
                                        Redefining Luxury
                                        <span className="text-[#FF5E14] block">Real Estate</span>
                                    </h1>
                                </FadeIn>

                                <FadeIn delay={0.2}>
                                    <p className="text-lg text-[#89726B] mb-8 max-w-lg">
                                        We combine cutting-edge AI technology with deep real estate expertise
                                        to help you find your dream property.
                                    </p>
                                </FadeIn>

                                <FadeIn delay={0.3}>
                                    <div className="flex flex-wrap gap-4">
                                        <Link
                                            href="/contact"
                                            className="px-8 py-4 bg-[#FF5E14] text-white rounded-2xl font-semibold hover:bg-[#E54D00] transition-all shadow-lg shadow-[#FF5E14]/20 hover:shadow-xl hover:scale-105 active:scale-95"
                                        >
                                            Get Started
                                        </Link>
                                        <Link
                                            href="/properties"
                                            className="px-8 py-4 bg-white text-[#1A1A1A] rounded-2xl font-semibold border-2 border-[#E8E0DD] hover:border-[#FF5E14] transition-all hover:scale-105 active:scale-95"
                                        >
                                            Browse Properties
                                        </Link>
                                    </div>
                                </FadeIn>
                            </div>

                            <FadeIn direction="right" delay={0.2}>
                                <div className="relative">
                                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
                                        <Image
                                            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop"
                                            alt="Luxury Real Estate"
                                            width={800}
                                            height={600}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>

                                    <motion.div
                                        className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl"
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.6 }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-[#FF5E14]/10 rounded-xl flex items-center justify-center">
                                                <FaStar className="w-6 h-6 text-[#FF5E14]" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-[#1A1A1A]">4.9/5 Rating</p>
                                                <p className="text-xs text-[#89726B]">From 2,500+ reviews</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>
                            </FadeIn>
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="py-20 bg-white">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {stats.map((stat, index) => (
                                <FadeIn key={index} delay={index * 0.1}>
                                    <div className="text-center">
                                        <div className="flex justify-center mb-3">
                                            <div className="w-14 h-14 bg-[#FF5E14]/10 rounded-2xl flex items-center justify-center">
                                                <stat.icon className="w-7 h-7 text-[#FF5E14]" />
                                            </div>
                                        </div>
                                        <p className="text-3xl font-bold text-[#1A1A1A]">{stat.value}</p>
                                        <p className="text-[#89726B] text-sm mt-1">{stat.label}</p>
                                    </div>
                                </FadeIn>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Mission Section */}
                <section className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <FadeIn>
                                <span className="inline-block px-4 py-2 bg-[#FF5E14]/10 text-[#FF5E14] rounded-full text-sm font-semibold mb-4">
                                    Our Mission
                                </span>
                                <h2 className="text-4xl font-bold text-[#1A1A1A] mb-4">
                                    Making Luxury Real Estate
                                    <span className="text-[#FF5E14]"> Accessible</span>
                                </h2>
                                <p className="text-lg text-[#89726B] mb-6">
                                    We believe everyone deserves to find their perfect home. Our AI-powered
                                    platform makes it easier than ever to discover, compare, and invest in
                                    luxury properties.
                                </p>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 bg-[#FF5E14]/10 rounded-full flex items-center justify-center">
                                            <MdCheck className="w-4 h-4 text-[#FF5E14]" />
                                        </div>
                                        <span className="text-[#1A1A1A]">AI-powered property matching</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 bg-[#FF5E14]/10 rounded-full flex items-center justify-center">
                                            <MdCheck className="w-4 h-4 text-[#FF5E14]" />
                                        </div>
                                        <span className="text-[#1A1A1A]">Expert guidance & support</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 bg-[#FF5E14]/10 rounded-full flex items-center justify-center">
                                            <MdCheck className="w-4 h-4 text-[#FF5E14]" />
                                        </div>
                                        <span className="text-[#1A1A1A]">Secure & transparent transactions</span>
                                    </div>
                                </div>
                            </FadeIn>

                            <FadeIn direction="right">
                                <div className="relative">
                                    <Image
                                        src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop"
                                        alt="Our Mission"
                                        width={800}
                                        height={600}
                                        className="rounded-3xl shadow-2xl object-cover w-full h-full"
                                    />
                                </div>
                            </FadeIn>
                        </div>
                    </div>
                </section>

                {/* Values Section */}
                <section className="py-20 bg-white">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <FadeIn className="text-center max-w-3xl mx-auto mb-12">
                            <span className="inline-block px-4 py-2 bg-[#FF5E14]/10 text-[#FF5E14] rounded-full text-sm font-semibold mb-4">
                                Our Values
                            </span>
                            <h2 className="text-4xl font-bold text-[#1A1A1A] mb-4">
                                What Drives Us
                            </h2>
                            <p className="text-lg text-[#89726B]">
                                Our core values guide everything we do, from how we treat our clients
                                to how we innovate in the real estate industry.
                            </p>
                        </FadeIn>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {values.map((value, index) => (
                                <FadeIn key={index} delay={index * 0.1}>
                                    <div className="bg-gradient-to-br from-[#FAF8F7] to-white p-6 rounded-3xl border border-[#E8E0DD] hover:border-[#FF5E14]/30 transition-all hover:shadow-xl group">
                                        <div className="w-14 h-14 bg-[#FF5E14]/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-[#FF5E14] transition-all">
                                            <value.icon className="w-7 h-7 text-[#FF5E14] group-hover:text-white transition-all" />
                                        </div>
                                        <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">{value.title}</h3>
                                        <p className="text-[#89726B]">{value.description}</p>
                                    </div>
                                </FadeIn>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Team Section */}
                <section className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <FadeIn className="text-center max-w-3xl mx-auto mb-12">
                            <span className="inline-block px-4 py-2 bg-[#FF5E14]/10 text-[#FF5E14] rounded-full text-sm font-semibold mb-4">
                                Our Team
                            </span>
                            <h2 className="text-4xl font-bold text-[#1A1A1A] mb-4">
                                Meet the Experts
                            </h2>
                            <p className="text-lg text-[#89726B]">
                                Our team of real estate professionals and AI experts work together
                                to provide you with the best experience.
                            </p>
                        </FadeIn>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {team.map((member, index) => (
                                <FadeIn key={index} delay={index * 0.1}>
                                    <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all group">
                                        <div className="relative aspect-square">
                                            <Image
                                                src={member.image}
                                                alt={member.name}
                                                width={400}
                                                height={400}
                                                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-lg font-bold text-[#1A1A1A]">{member.name}</h3>
                                            <p className="text-[#89726B] text-sm mb-4">{member.role}</p>
                                            <div className="flex gap-3">
                                                <Link href="#" className="text-[#89726B] hover:text-[#FF5E14] transition-colors">
                                                    <FaLinkedinIn className="w-4 h-4" />
                                                </Link>
                                                <Link href="#" className="text-[#89726B] hover:text-[#FF5E14] transition-colors">
                                                    <FaTwitter className="w-4 h-4" />
                                                </Link>
                                                <Link href="#" className="text-[#89726B] hover:text-[#FF5E14] transition-colors">
                                                    <FaEnvelope className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </FadeIn>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 bg-gradient-to-br from-[#FF5E14] to-[#E54D00]">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <FadeIn className="text-center text-white">
                            <h2 className="text-4xl font-bold mb-4">Ready to Find Your Dream Home?</h2>
                            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
                                Join thousands of happy clients who found their perfect property with Luxe AI.
                            </p>
                            <Link
                                href="/properties"
                                className="inline-block px-8 py-4 bg-white text-[#1A1A1A] rounded-2xl font-semibold hover:shadow-xl hover:scale-105 transition-all active:scale-95"
                            >
                                Browse Properties
                            </Link>
                        </FadeIn>
                    </div>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default AboutPage;