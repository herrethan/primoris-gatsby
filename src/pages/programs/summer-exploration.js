import React from 'react';
import Header from '../../components/header';
import Footer from '../../components/footer';
import SEO from '../../components/seo';
import SummerProgramInquiry from '../../components/summer-program-inquiry';
import { SummerProgramBody } from '../../components/summer-program';
import program from '../../../content/summer-program.json';
import { PROGRAM_NAME, programDescription, programState } from '../../utils/summer-program';

const SummerExploration = () => {
  const state = programState(program);
  return <>
    <SEO title={PROGRAM_NAME} description={state.isOpen ? programDescription(program) : state.statusMessage} />
    <Header height={100} />
    <main className="content"><SummerProgramBody program={program} /></main>
    <SummerProgramInquiry program={program} />
    <Footer />
  </>;
};

export default SummerExploration;
