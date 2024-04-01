// pages/index.js
import {
  Container,
  Flex,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  Button,
  VStack,
  HStack,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  Text,
  useToast,
  Spinner,
  Grid,
  Box,
  Tooltip,
  Switch,
  FormHelperText,
  useColorMode,
  IconButton,
  useColorModeValue
} from '@chakra-ui/react';
import { FaSun, FaMoon, FaGithub } from 'react-icons/fa';
import OpenAI from "openai";
import { useState, useRef, useEffect } from 'react';
import { saveAs } from 'file-saver'; // npm install file-saver

export default function Home() {
  const { colorMode, toggleColorMode } = useColorMode();
  const formBackground = useColorModeValue("white", "gray.700");
  const textColor = useColorModeValue("gray.700", "white");
  const [apiKeyInput, setApiKey] = useState('');
  const [model, setModel] = useState('tts-1');
  const [inputText, setInputText] = useState('');
  const [voice, setVoice] = useState('alloy');
  const [speed, setSpeed] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sliderValue, setSliderValue] = useState(1);
  const [showTooltip, setShowTooltip] = useState(false);
  const sliderRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const toast = useToast();

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleModelToggle = () => setModel(model === 'tts-1' ? 'tts-1-hd' : 'tts-1');
  const handleDownload = () => saveAs(audioUrl, 'speech.mp3');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAudioUrl(null);
    try {
      const headers = new Headers();
      headers.append("Authorization", `Bearer ${apiKeyInput}`);
      headers.append("Content-Type", "application/json");
      const body = JSON.stringify({
        model: model,
        input: inputText,
        voice: voice,
        speed: speed.toFixed(1)
      });
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: headers,
        body: body,
      }); 
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      setAudioUrl(audioUrl);
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: 'An error occurred',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.value.length <= 4096) {
      setInputText(e.target.value);
    }
  };

  return (
    <Container bg={formBackground} color={textColor} maxW="container.xl" p={4} borderRadius="lg" boxShadow="base">
      <Flex justify="flex-end">
        <IconButton aria-label="Toggle dark mode" icon={colorMode === 'light' ? <FaMoon /> : <FaSun />} onClick={toggleColorMode} m={2} />
        <IconButton aria-label="GitHub" icon={<FaGithub />} as="a" href="https://github.com/FardinHash" target="_blank" m={2} />
      </Flex>
      <VStack spacing={8} as="form" onSubmit={handleSubmit}>
        <Heading>TTS Engine</Heading>
        <Text fontSize="sm">Powered by OpenAI</Text>

        <FormControl isRequired>
          <FormLabel>API Key</FormLabel>
          <Input type='password' placeholder='Enter your OpenAI API key' value={apiKeyInput} onChange={(e) => setApiKey(e.target.value)} />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Input Text</FormLabel>
          <Textarea placeholder='Enter text' value={inputText} onChange={handleInputChange} resize="vertical" maxLength={4096} />
          <Text align="right">{inputText.length} / 4096</Text>
        </FormControl>

        <FormControl>
          <FormLabel>Voice</FormLabel>
          <Select placeholder="Select voice" value={voice} onChange={(e) => setVoice(e.target.value)}>
            <option value='alloy'>Alloy</option>
            <option value='echo'>Echo</option>
            <option value='fable'>Fable</option>
            <option value='onyx'>Onyx</option>
            <option value='nova'>Nova</option>
            <option value='shimmer'>Shimmer</option>
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel>Speed</FormLabel>
          <Slider defaultValue={1} min={0.25} max={4} step={0.25} onChange={(v) => setSpeed(v)} onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
            <SliderTrack>
              <SliderFilledTrack />
            </SliderTrack>
            <SliderThumb boxSize={6}>
              {showTooltip && <Tooltip label={`${speed.toFixed(2)}x`}>{speed}</Tooltip>}
            </SliderThumb>
          </Slider>
        </FormControl>

        <Button colorScheme="blue" isLoading={isSubmitting} type='submit'>Create Speech</Button>
        {audioUrl && (
          <>
            <audio controls src={audioUrl}>Your browser does not support the audio element.</audio>
            <Button onClick={handleDownload}>Download MP3</Button>
          </>
        )}
      </VStack>
    </Container>
  );
}
