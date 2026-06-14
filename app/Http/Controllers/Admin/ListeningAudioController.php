<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ListeningAudio;
use App\Models\Module;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ListeningAudioController extends Controller
{
    public function index()
    {
        $audios = ListeningAudio::with('module')
            ->withCount('questions')
            ->latest()
            ->paginate(10);

        $modules = Module::all();

        return Inertia::render('Admin/ListeningAudios/Index', [
            'audios' => $audios,
            'modules' => $modules,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'module_id' => 'required|exists:modules,id',
            'title' => 'required|string|max:255',
            'audio' => 'required|file|mimes:mp3,wav,m4a,aac,ogg,mpga|max:10240',
        ]);

        $validated['audio_path'] = $request->file('audio')->store('audio/listening', 'public');
        unset($validated['audio']);

        ListeningAudio::create($validated);

        return redirect()->back()->with('success', 'Audio uploaded successfully.');
    }

    public function update(Request $request, ListeningAudio $listeningAudio)
    {
        $validated = $request->validate([
            'module_id' => 'required|exists:modules,id',
            'title' => 'required|string|max:255',
            'audio' => 'nullable|file|mimes:mp3,wav,m4a,aac,ogg,mpga|max:10240',
        ]);

        if ($request->hasFile('audio')) {
            if ($listeningAudio->audio_path) {
                Storage::disk('public')->delete($listeningAudio->audio_path);
            }
            $validated['audio_path'] = $request->file('audio')->store('audio/listening', 'public');
        }
        unset($validated['audio']);

        $listeningAudio->update($validated);

        return redirect()->back()->with('success', 'Audio updated successfully.');
    }

    public function destroy(ListeningAudio $listeningAudio)
    {
        if ($listeningAudio->audio_path) {
            Storage::disk('public')->delete($listeningAudio->audio_path);
        }

        $listeningAudio->delete();

        return redirect()->back()->with('success', 'Audio deleted successfully.');
    }
}
