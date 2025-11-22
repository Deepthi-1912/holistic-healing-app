import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { Button } from '@/components/ui/button';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Leaf } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const AGORA_APP_ID = 'c1e4ee2e7d354cbaae60fab2ac7c3c98';

const VideoCall = ({ user }) => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [appointment, setAppointment] = useState(null);
  const [agoraClient, setAgoraClient] = useState(null);
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [remoteUsers, setRemoteUsers] = useState({});
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    fetchAppointment();
    return () => {
      leaveChannel();
    };
  }, []);

  const fetchAppointment = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API}/appointments/${appointmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointment(response.data);
      initializeAgora(response.data);
    } catch (error) {
      toast.error('Failed to load appointment');
      navigate(-1);
    }
  };

  const initializeAgora = async (appt) => {
    try {
      const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
      setAgoraClient(client);

      // Get Agora token
      const token = localStorage.getItem('token');
      const uid = parseInt(user.id.replace(/[^0-9]/g, '').slice(0, 8)) || Math.floor(Math.random() * 100000);
      
      const tokenResponse = await axios.post(`${API}/agora/token`, {
        channel_name: appt.channel_name,
        uid: uid
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const agoraToken = tokenResponse.data.token;

      // Handle remote users
      client.on('user-published', async (remoteUser, mediaType) => {
        await client.subscribe(remoteUser, mediaType);
        
        if (mediaType === 'video') {
          setRemoteUsers(prev => ({
            ...prev,
            [remoteUser.uid]: { ...prev[remoteUser.uid], videoTrack: remoteUser.videoTrack }
          }));
        }
        
        if (mediaType === 'audio') {
          remoteUser.audioTrack.play();
          setRemoteUsers(prev => ({
            ...prev,
            [remoteUser.uid]: { ...prev[remoteUser.uid], audioTrack: remoteUser.audioTrack }
          }));
        }
      });

      client.on('user-unpublished', (remoteUser, mediaType) => {
        if (mediaType === 'video') {
          setRemoteUsers(prev => {
            const updated = { ...prev };
            if (updated[remoteUser.uid]) {
              delete updated[remoteUser.uid].videoTrack;
            }
            return updated;
          });
        }
      });

      client.on('user-left', (remoteUser) => {
        setRemoteUsers(prev => {
          const updated = { ...prev };
          delete updated[remoteUser.uid];
          return updated;
        });
      });

      // Join channel
      await client.join(AGORA_APP_ID, appt.channel_name, agoraToken, uid);
      
      // Create local tracks
      const videoTrack = await AgoraRTC.createCameraVideoTrack();
      const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
      
      setLocalVideoTrack(videoTrack);
      setLocalAudioTrack(audioTrack);
      
      // Play local video
      videoTrack.play('local-video');
      
      // Publish local tracks
      await client.publish([videoTrack, audioTrack]);
      
      setIsJoined(true);
      toast.success('Joined consultation');
    } catch (error) {
      console.error('Agora initialization error:', error);
      toast.error('Failed to join video call');
    }
  };

  const toggleVideo = async () => {
    if (localVideoTrack) {
      await localVideoTrack.setEnabled(!isVideoOn);
      setIsVideoOn(!isVideoOn);
    }
  };

  const toggleAudio = async () => {
    if (localAudioTrack) {
      await localAudioTrack.setEnabled(!isAudioOn);
      setIsAudioOn(!isAudioOn);
    }
  };

  const leaveChannel = async () => {
    if (localVideoTrack) {
      localVideoTrack.stop();
      localVideoTrack.close();
    }
    if (localAudioTrack) {
      localAudioTrack.stop();
      localAudioTrack.close();
    }
    if (agoraClient) {
      await agoraClient.leave();
    }
    setIsJoined(false);
  };

  const handleEndCall = async () => {
    await leaveChannel();
    toast.success('Call ended');
    navigate(user.role === 'doctor' ? '/doctor-dashboard' : '/patient-dashboard');
  };

  useEffect(() => {
    // Play remote videos
    Object.keys(remoteUsers).forEach(uid => {
      const user = remoteUsers[uid];
      if (user.videoTrack) {
        user.videoTrack.play(`remote-video-${uid}`);
      }
    });
  }, [remoteUsers]);

  if (!appointment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col" data-testid="video-call-page">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Leaf className="w-6 h-6 text-emerald-400" />
          <div>
            <h1 className="text-white font-semibold">Consultation</h1>
            <p className="text-gray-400 text-sm">{appointment.channel_name}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isJoined ? 'bg-green-400 pulse-effect' : 'bg-gray-400'}`}></div>
          <span className="text-gray-300 text-sm">{isJoined ? 'Connected' : 'Connecting...'}</span>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Local Video */}
        <div className="relative bg-gray-800 rounded-2xl overflow-hidden" data-testid="local-video-container">
          <div id="local-video" className="w-full h-full min-h-[300px]"></div>
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 px-3 py-1 rounded-full">
            <p className="text-white text-sm">You</p>
          </div>
          {!isVideoOn && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
              <VideoOff className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>

        {/* Remote Videos */}
        {Object.keys(remoteUsers).length === 0 ? (
          <div className="bg-gray-800 rounded-2xl flex items-center justify-center" data-testid="waiting-for-remote">
            <div className="text-center">
              <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-10 h-10 text-gray-500" />
              </div>
              <p className="text-gray-400">Waiting for other participant...</p>
            </div>
          </div>
        ) : (
          Object.keys(remoteUsers).map(uid => (
            <div key={uid} className="relative bg-gray-800 rounded-2xl overflow-hidden" data-testid={`remote-video-${uid}`}>
              <div id={`remote-video-${uid}`} className="w-full h-full min-h-[300px]"></div>
              <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 px-3 py-1 rounded-full">
                <p className="text-white text-sm">Remote User</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-800 px-6 py-6 flex items-center justify-center space-x-4">
        <Button
          onClick={toggleVideo}
          className={`w-14 h-14 rounded-full ${isVideoOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'}`}
          data-testid="toggle-video-btn"
        >
          {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
        </Button>
        
        <Button
          onClick={toggleAudio}
          className={`w-14 h-14 rounded-full ${isAudioOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'}`}
          data-testid="toggle-audio-btn"
        >
          {isAudioOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
        </Button>
        
        <Button
          onClick={handleEndCall}
          className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700"
          data-testid="end-call-btn"
        >
          <PhoneOff className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
};

export default VideoCall;
