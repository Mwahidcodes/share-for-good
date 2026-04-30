import { Link, useNavigate } from 'react-router-dom';
import {
    HandHeart,
    Target,
    Eye,
    Users,
    Award,
    Globe,
    TrendingUp,
    HeartHandshake,
    Shield,
    Sparkles,
    ArrowLeft
} from 'lucide-react';

const About = () => {
    const navigate = useNavigate();
    const values = [
        {
            icon: HandHeart,
            title: 'Compassion',
            description: 'Every action we take is driven by genuine care for those in need.',
        },
        {
            icon: Eye,
            title: 'Transparency',
            description: 'Complete visibility into how donations are collected and distributed.',
        },
        {
            icon: HeartHandshake,
            title: 'Trust',
            description: 'Building lasting relationships through verified processes and accountability.',
        },
        {
            icon: Sparkles,
            title: 'Impact',
            description: 'Measuring success by the real difference we make in peoples lives.',
        },
    ];

    const team = [
        {
            name: 'Muhammad Ali',
            role: 'Founder & CEO',
            image: '/assets/images/pakistani_man_ceo_1777119194200.png',
            bio: 'Passionate about creating social impact through technology.',
        },
        {
            name: 'Ayesha Malik',
            role: 'Head of Operations',
            image: '/assets/images/pakistani_woman_operations_1777119209728.png',
            bio: 'Ensures smooth donation processes and recipient verification.',
        },
        {
            name: 'Hassan Ahmed',
            role: 'Tech Lead',
            image: '/assets/images/pakistani_man_tech_lead_1777119224766.png',
            bio: 'Building secure and scalable platforms for good.',
        },
        {
            name: 'Fatima Khan',
            role: 'Community Manager',
            image: '/assets/images/pakistani_woman_community_manager_1777119241209.png',
            bio: 'Connecting donors and recipients with care and empathy.',
        },
    ];



    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="relative py-6 bg-gradient-to-br from-primary-50 via-white to-secondary-50 overflow-hidden">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%2310b981%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-start mb-4">
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="w-10 h-10 border-2 border-gray-300 rounded-lg flex items-center justify-center hover:border-primary-500 hover:bg-primary-50 transition-all flex-shrink-0"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-primary-600" />
                        </button>
                        
                        <div className="text-center max-w-3xl mx-auto flex-1">

                            <h1 className="text-3xl md:text-4xl font-bold font-poppins text-gray-900 mb-2">
                                About <span className="gradient-text">Share4Good</span>
                            </h1>

                            <p className="text-sm text-gray-600">
                                We're on a mission to create a world where generosity flows freely,
                                connecting those who want to give with those who need support —
                                all through a trusted, transparent platform.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12">
                        <div className="card bg-gradient-to-br from-primary-50 to-primary-100/30 border-primary-200">
                            <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mb-6">
                                <Target className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4 font-poppins">Our Mission</h2>
                            <p className="text-gray-700 leading-relaxed text-lg">
                                To build Pakistan's most trusted donation ecosystem where every contribution
                                — whether cash or products — reaches verified recipients through a transparent,
                                secure, and caring process.
              </p>
            </div>

                        <div className="card bg-gradient-to-br from-secondary-50 to-secondary-100/30 border-secondary-200">
                            <div className="w-16 h-16 bg-secondary-500 rounded-2xl flex items-center justify-center mb-6">
                                <Eye className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4 font-poppins">Our Vision</h2>
                            <p className="text-gray-700 leading-relaxed text-lg">
                                A Pakistan where no one suffers due to lack of resources, where technology
                                bridges the gap between generosity and need, creating lasting positive change
                                in communities across the nation.
              </p>
            </div>
                    </div>
                </div>
            </section>

            {/* Our Values */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="section-title">Our Core <span className="gradient-text">Values</span></h2>
                        <p className="section-subtitle mt-4">
                            The principles that guide everything we do
              </p>
            </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map((value, index) => (
                            <div key={index} className="card-hover text-center group">
                                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                                    <value.icon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3 font-poppins">
                                    {value.title}
                                </h3>
                                <p className="text-gray-600">{value.description}</p>
                            </div>
                        ))}
            </div>
          </div>
        </section>



            {/* Team Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="section-title">Meet Our <span className="gradient-text">Team</span></h2>
                        <p className="section-subtitle mt-4">
                            Dedicated individuals working to make a difference
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {team.map((member, index) => (
                            <div key={index} className="card-hover text-center group">
                                <div className="relative w-32 h-32 mx-auto mb-6">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="w-full h-full rounded-full object-cover shadow-lg group-hover:shadow-xl transition-shadow"
                                    />
                                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-500/20 to-secondary-500/20 group-hover:opacity-0 transition-opacity"></div>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-800 font-poppins">{member.name}</h3>
                                <p className="text-primary-600 font-medium mb-3">{member.role}</p>
                                <p className="text-gray-600 text-sm">{member.bio}</p>
                            </div>
                        ))}
                    </div>
            </div>
            </section>

            {/* Impact Stats */}
            <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-white font-poppins">Our Impact in Numbers</h2>
            </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { value: 'Rs. 2.5M+', label: 'Total Donated' },
                            { value: '5,000+', label: 'Lives Changed' },
                            { value: '1,500+', label: 'Products Shared' },
                            { value: '98%', label: 'Satisfaction Rate' },
                        ].map((stat, index) => (
                            <div key={index} className="text-center">
                                <div className="text-4xl md:text-5xl font-bold text-white font-poppins">{stat.value}</div>
                                <div className="text-white/80 mt-2">{stat.label}</div>
            </div>
                        ))}
            </div>
          </div>
        </section>

            {/* CTA */}
            <section className="py-20 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Globe className="w-16 h-16 mx-auto text-primary-500 mb-6" />
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-poppins mb-6">
                        Join Our Mission
                    </h2>
                    <p className="text-xl text-gray-600 mb-8">
                        Whether you want to donate, volunteer, or spread the word —
                        there's a place for you in the Share4Good family.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/signup" className="btn-primary">
                            Get Started Today
            </Link>
                        <Link to="/contact" className="btn-secondary">
              Contact Us
            </Link>
                    </div>
          </div>
        </section>
    </div>
  );
};

export default About;
