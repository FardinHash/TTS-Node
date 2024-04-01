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
import { FaSun, FaMoon, FaGithub, FaLinkedin } from 'react-icons/fa';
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

  useEffect(() => {
    const disableRightClick = (event) => {
      event.preventDefault();
    };
    document.addEventListener('contextmenu', disableRightClick);

    const disableDevToolsShortcut = (event) => {
      if (event.key === 'F12' || (event.ctrlKey && event.shiftKey && (event.key === 'I' || event.key === 'C' || event.key === 'J'))) {
        event.preventDefault();
        alert('Developer tools are disabled.');
      }
    };
    document.addEventListener('keydown', disableDevToolsShortcut);

    return () => {
      document.removeEventListener('contextmenu', disableRightClick);
      document.removeEventListener('keydown', disableDevToolsShortcut);
    };
  }, []);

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
    <Container bg={formBackground}
    color={textColor}
    maxW="container.xl"
    borderRadius="lg"
    boxShadow="base"
    p={4}
    mt={4}>
      <Flex minHeight="10vh" alignItems="center" justifyContent="center" p={4} mt={4}>
        <IconButton aria-label="Toggle dark mode" icon={colorMode === 'light' ? <FaMoon /> : <FaSun />} onClick={toggleColorMode} m={2} />
        <IconButton aria-label="GitHub" icon={<FaGithub />} as="a" href="https://github.com/FardinHash" target="_blank" m={2} />
        <IconButton aria-label="LinkedIn" icon={<FaLinkedin />} as="a" href="https://www.linkedin.com/in/fardinkai" target="_blank" m={2}
  />
      </Flex>
      <VStack spacing={8} as="form" onSubmit={handleSubmit}>
        <Heading>TTS Engine</Heading>
        <Text fontSize="sm">© Excelengine</Text>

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
